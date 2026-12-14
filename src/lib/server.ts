import "server-only";
import { cookies, headers } from "next/headers";

/** Tout ce qui parle à l'API se passe ici, côté serveur : le navigateur ne voit jamais les jetons. */
export const API = (process.env.API_URL ?? "http://localhost:4000").replace(/\/$/, "");
const SECURE = process.env.NODE_ENV === "production";
export const C = { access: "cu_at", refresh: "cu_rt", challenge: "cu_ch" } as const;
const base = { httpOnly: true, secure: SECURE, sameSite: "strict" as const, path: "/" };

export type Tokens = { accessToken: string; refreshToken: string; expiresIn: number };

export async function setSession(t: Tokens) {
  const jar = await cookies();
  jar.set(C.access, t.accessToken, { ...base, maxAge: Math.max(60, t.expiresIn - 30) });
  jar.set(C.refresh, t.refreshToken, { ...base, maxAge: 24 * 3600 });
}
export async function clearSession() {
  const jar = await cookies();
  for (const n of Object.values(C)) jar.delete(n);
}
export async function setChallenge(value: string) {
  (await cookies()).set(C.challenge, value, { ...base, maxAge: 600 });
}

/** En-têtes ajoutés à chaque appel : l'adresse réelle de l'administrateur, certifiée par la clé interne. */
export async function forwardHeaders(): Promise<Record<string, string>> {
  const h = await headers();
  const ip = h.get("x-real-ip") ?? h.get("x-forwarded-for")?.split(",").pop()?.trim() ?? "";
  return { "user-agent": h.get("user-agent") ?? "", ...(process.env.INTERNAL_KEY && ip ? { "x-internal-key": process.env.INTERNAL_KEY, "x-client-ip": ip } : {}) };
}

/** Une requête qui modifie quelque chose doit venir de notre propre page (défense contre les requêtes forgées). */
export async function sameOrigin(req: Request) {
  if (req.headers.get("x-cu") !== "1") return false;
  const origin = req.headers.get("origin");
  if (!origin) return req.method === "GET";
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host");
  try { return new URL(origin).host === host; } catch { return false; }
}

export async function apiFetch(path: string, init: RequestInit & { token?: string } = {}) {
  const { token, ...rest } = init;
  return fetch(`${API}${path}`, { ...rest, cache: "no-store", headers: { ...(await forwardHeaders()), ...(token ? { authorization: `Bearer ${token}` } : {}), ...(rest.headers as Record<string, string> | undefined) } });
}
export const postJson = (path: string, body: unknown, token?: string) => apiFetch(path, { method: "POST", token, headers: { "content-type": "application/json" }, body: JSON.stringify(body) });

// Plusieurs requêtes arrivent souvent ensemble quand le jeton d'accès expire : une seule renouvelle la session, les autres attendent son résultat.
const refreshing = new Map<string, Promise<Tokens | null>>();
export function refreshSession(refreshToken: string, fwd: Record<string, string>): Promise<Tokens | null> {
  let p = refreshing.get(refreshToken);
  if (!p) {
    p = fetch(`${API}/v1/admin/auth/refresh`, { method: "POST", cache: "no-store", headers: { ...fwd, "content-type": "application/json" }, body: JSON.stringify({ refreshToken }) })
      .then(async (r) => (r.ok ? ((await r.json()) as Tokens) : null))
      .catch(() => null);
    refreshing.set(refreshToken, p);
    setTimeout(() => refreshing.delete(refreshToken), 30_000);
  }
  return p;
}

export const unavailable = () => Response.json({ code: "api_injoignable", message: "Le serveur CoeurUni ne répond pas. Réessayez dans un instant." }, { status: 502 });
