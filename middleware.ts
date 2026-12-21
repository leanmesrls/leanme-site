import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

import {
  LEAN_HUMAN_COOKIE,
  readLeanHumanSession,
} from "@/lib/teresa-public/admin-auth";

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname === "/lean-human/login") {
    return NextResponse.next();
  }

  if (pathname.startsWith("/lean-human")) {
    const token = request.cookies.get(LEAN_HUMAN_COOKIE)?.value;
    const session = token ? await readLeanHumanSession(token) : null;
    if (!session) {
      const login = new URL("/lean-human/login", request.url);
      login.searchParams.set("next", pathname);
      return NextResponse.redirect(login);
    }
  }

  const response = NextResponse.next();
  if (pathname === "/future-cookie/anteprima") {
    response.cookies.set("fc_anteprima", "1", {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 14,
    });
  }
  return response;
}

export const config = {
  matcher: ["/lean-human", "/lean-human/:path*", "/future-cookie/anteprima"],
};
