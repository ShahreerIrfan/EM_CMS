import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { verifySessionToken, SESSION_COOKIE } from "@/lib/session";

const EMPLOYEE_ALLOWED_PATHS = ["/expenses/add", "/expenses/mine"];
const EMPLOYEE_DEFAULT_PATH = "/expenses/add";

export function proxy(request: NextRequest) {
  const token = request.cookies.get(SESSION_COOKIE)?.value;
  const session = verifySessionToken(token);

  if (!session) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("from", request.nextUrl.pathname);
    return NextResponse.redirect(loginUrl);
  }

  if (session.role === "employee" && !EMPLOYEE_ALLOWED_PATHS.includes(request.nextUrl.pathname)) {
    return NextResponse.redirect(new URL(EMPLOYEE_DEFAULT_PATH, request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!login|_next/static|_next/image|favicon.ico).*)"],
};
