import { postJson, sameOrigin, unavailable } from "@/lib/server";

export async function POST(req: Request) {
  if (!(await sameOrigin(req))) return Response.json({ message: "Requête refusée." }, { status: 403 });
  const b = (await req.json().catch(() => ({}))) as Record<string, unknown>;
  // On ne relaie que les champs attendus ; l'API vérifie chacun d'eux.
  const str = (k: string) => (typeof b[k] === "string" ? (b[k] as string) : "");
  try {
    const r = await postJson("/v1/site/waitlist", { firstName: str("firstName"), lastName: str("lastName"), email: str("email"), confession: str("confession"), country: str("country"), church: str("church"), platform: str("platform"), captcha: str("captcha") || undefined });
    return Response.json(await r.json(), { status: r.status });
  } catch {
    return unavailable();
  }
}
