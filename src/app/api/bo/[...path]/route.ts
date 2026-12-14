import { cookies } from "next/headers";
import { API, C, clearSession, forwardHeaders, refreshSession, sameOrigin, setSession, unavailable } from "@/lib/server";

/** Relais vers l'API du back-office. Le jeton vit dans un cookie illisible par le navigateur et se renouvelle tout seul. */
async function relay(req: Request, ctx: { params: Promise<{ path: string[] }> }) {
  if (!(await sameOrigin(req))) return Response.json({ code: "origine_refusee", message: "Requête refusée." }, { status: 403 });
  const { path } = await ctx.params;
  const jar = await cookies();
  const fwd = await forwardHeaders();
  const url = `${API}/v1/admin/${path.map(encodeURIComponent).join("/")}${new URL(req.url).search}`;
  const type = req.headers.get("content-type");
  const body = req.method === "GET" || req.method === "DELETE" ? undefined : await req.arrayBuffer();
  const send = (token: string) => fetch(url, { method: req.method, cache: "no-store", headers: { ...fwd, authorization: `Bearer ${token}`, ...(type && body?.byteLength ? { "content-type": type } : {}) }, body: body?.byteLength ? body : undefined });

  let access = jar.get(C.access)?.value;
  const refresh = jar.get(C.refresh)?.value;
  try {
    let res = access ? await send(access) : null;
    if ((!res || res.status === 401) && refresh) {
      const t = await refreshSession(refresh, fwd);
      if (t) { await setSession(t); access = t.accessToken; res = await send(access); }
      else res = null;
    }
    if (!res || res.status === 401) {
      await clearSession();
      return Response.json({ code: "session_expiree", message: "Votre session a expiré. Reconnectez-vous." }, { status: 401 });
    }
    return new Response(res.status === 204 ? null : await res.arrayBuffer(), { status: res.status, headers: { "content-type": res.headers.get("content-type") ?? "application/json" } });
  } catch {
    return unavailable();
  }
}
export { relay as GET, relay as POST, relay as PUT, relay as PATCH, relay as DELETE };
