import { postJson, sameOrigin, unavailable } from "@/lib/server";

export async function POST(req: Request) {
  if (!(await sameOrigin(req))) return Response.json({ message: "Requête refusée." }, { status: 403 });
  const b = (await req.json().catch(() => ({}))) as Record<string, string>;
  try {
    const r = await postJson("/v1/site/waitlist", { email: b.email, platform: b.platform ?? "", captcha: b.captcha });
    return Response.json(await r.json(), { status: r.status });
  } catch {
    return unavailable();
  }
}
