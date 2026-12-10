import { NextResponse, type NextRequest } from "next/server";

const COOKIE = "lang";
const ONE_YEAR = 60 * 60 * 24 * 365;

export function proxy(request: NextRequest) {
  const existing = request.cookies.get(COOKIE)?.value;
  if (existing === "es" || existing === "en") {
    return NextResponse.next();
  }

  const accept = request.headers.get("accept-language")?.toLowerCase() ?? "";
  const prefersEnglish = /(^|,)\s*en\b/.test(accept) || accept.startsWith("en");
  const lang = prefersEnglish ? "en" : "es";

  request.cookies.set(COOKIE, lang);
  const response = NextResponse.next({ request });
  response.cookies.set(COOKIE, lang, {
    path: "/",
    maxAge: ONE_YEAR,
    sameSite: "lax",
  });
  return response;
}

export const config = {
  matcher: ["/((?!_next|api|cv|.*\\..*).*)"],
};
