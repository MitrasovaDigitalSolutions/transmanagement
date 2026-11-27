import { NextResponse } from "next/server";
import {
  getDefaultHomePath,
  getRequiredPermission,
} from "@/config/route-permissions";
import { auth } from "@/lib/auth/auth";
import { can, canAccessDashboard } from "@/lib/auth/permissions";

export const proxy = auth((request): NextResponse => {
  const { pathname, search } = request.nextUrl;
  const session = request.auth;
  const isAuthenticated = Boolean(session?.accessToken);
  const permissions = session?.user.permissions ?? [];

  if (pathname === "/login") {
    if (isAuthenticated) {
      return NextResponse.redirect(
        new URL(getDefaultHomePath(permissions), request.url)
      );
    }
    return NextResponse.next();
  }

  if (!isAuthenticated) {
    const loginUrl = new URL("/login", request.url);
    const callbackTarget = `${pathname}${search}`;
    if (callbackTarget && callbackTarget !== "/") {
      loginUrl.searchParams.set("callbackUrl", callbackTarget);
    }
    return NextResponse.redirect(loginUrl);
  }

  if (pathname === "/" && !canAccessDashboard(permissions)) {
    return NextResponse.redirect(
      new URL(getDefaultHomePath(permissions), request.url)
    );
  }

  if (pathname === "/forbidden" || pathname === "/profile") {
    return NextResponse.next();
  }

  const requiredPermission = getRequiredPermission(pathname);
  if (requiredPermission && !can(permissions, requiredPermission)) {
    return NextResponse.redirect(new URL("/forbidden", request.url));
  }

  return NextResponse.next();
});

export const config = {
  matcher: [
    "/((?!api/auth|api/storage|api/files|api/uploads|_next/static|_next/image|favicon.ico|.*\\..*).*)",
  ],
};
