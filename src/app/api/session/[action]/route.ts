import { cookies } from "next/headers";
import { C, apiFetch, clearSession, postJson, sameOrigin, setChallenge, setSession, unavailable, type Tokens } from "@/lib/server";

type Opened = Tokens & { admin: unknown };
const refused = () => Response.json({ code: "origine_refusee", message: "Requête refusée." }, { status: 403 });

export async function POST(req: Request, ctx: { params: Promise<{ action: string }> }) {
  if (!(await sameOrigin(req))) return refused();
  const { action } = await ctx.params;
  const jar = await cookies();
  const body = (await req.json().catch(() => ({}))) as Record<string, string>;
  try {
    if (action === "login") {
      const r = await postJson("/v1/admin/auth/login", { email: body.email, password: body.password, captcha: body.captcha });
      const d = await r.json();
      if (!r.ok) return Response.json(d, { status: r.status });
      if (d.step === "code") { await setChallenge(d.challenge); return Response.json({ step: "code", sentTo: d.sentTo }); }
      await setSession(d as Opened);
      return Response.json({ step: "done", admin: d.admin });
    }
    if (action === "verify") {
      const challenge = jar.get(C.challenge)?.value;
      if (!challenge) return Response.json({ code: "connexion_expiree", message: "Cette connexion a expiré. Recommencez." }, { status: 401 });
      const r = await postJson("/v1/admin/auth/verify", { challenge, code: body.code });
      const d = await r.json();
      if (!r.ok) return Response.json(d, { status: r.status });
      await setSession(d as Opened);
      jar.delete(C.challenge);
      return Response.json({ admin: d.admin });
    }
    if (action === "password") {
      const r = await postJson("/v1/admin/auth/password", { current: body.current, next: body.next }, jar.get(C.access)?.value);
      const d = await r.json();
      if (!r.ok) return Response.json(d, { status: r.status });
      await setSession(d as Opened);
      return Response.json({ admin: d.admin });
    }
    if (action === "logout") {
      const refreshToken = jar.get(C.refresh)?.value;
      if (refreshToken) await postJson("/v1/admin/auth/logout", { refreshToken }).catch(() => null);
      await clearSession();
      return Response.json({ ok: true });
    }
  } catch {
    return unavailable();
  }
  return Response.json({ code: "introuvable", message: "Introuvable." }, { status: 404 });
}

void apiFetch;
