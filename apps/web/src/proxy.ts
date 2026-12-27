import { NextResponse, type NextRequest } from "next/server";
import { USER_COOKIE } from "@/lib/auth";

export function proxy(request: NextRequest) {
  const hasUser = request.cookies.has(USER_COOKIE);

  if (!hasUser) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    url.search = "";
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/app/:path*"],
};
