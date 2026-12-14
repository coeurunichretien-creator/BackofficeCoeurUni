import { NextResponse, type NextRequest } from "next/server";

/** Sans session, aucune page du back-office n'est servie : retour à la connexion. Les données, elles, sont protégées par l'API. */
export function proxy(req: NextRequest) {
  const signedIn = req.cookies.has("cu_rt");
  const onLogin = req.nextUrl.pathname === "/admin/connexion";
  if (!signedIn && !onLogin) {
    const url = new URL("/admin/connexion", req.url);
    if (req.nextUrl.pathname !== "/admin") url.searchParams.set("retour", req.nextUrl.pathname);
    return NextResponse.redirect(url);
  }
  if (signedIn && onLogin) return NextResponse.redirect(new URL("/admin", req.url));
  return NextResponse.next();
}
export const config = { matcher: ["/admin", "/admin/:path*"] };
