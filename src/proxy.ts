import jwt, { JwtPayload } from "jsonwebtoken";
import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import {
  getDefaultDashboardRoute,
  getRouteOwner,
  isAuthRoute,
  isValidRedirectForRole,
  UserRole,
} from "./lib/auth-utils";
import { getNewAccessToken } from "./services/auth/auth.service";
import { deleteCookie, getCookie } from "./services/auth/tokenHandlers";

export async function proxy(request: NextRequest) {
  const pathname = request.nextUrl.pathname;
  const rawUrl = new URL(request.url);
  const hasTokenRefreshedParam = rawUrl.searchParams.has("tokenRefreshed");

  // Break redirect loop after transparent refresh
  if (hasTokenRefreshedParam) {
    const url = request.nextUrl.clone();
    url.searchParams.delete("tokenRefreshed");
    return NextResponse.redirect(url);
  }

  // Transparently refresh expired accessToken if refreshToken is valid
  let tokenRefreshResult: { tokenRefreshed?: boolean } | null = null;
  try {
    tokenRefreshResult = await getNewAccessToken();
  } catch (e) {
    console.error("[proxy] getNewAccessToken failed:", e);
  }

  if (tokenRefreshResult?.tokenRefreshed) {
    const url = request.nextUrl.clone();
    url.searchParams.set("tokenRefreshed", "true");
    return NextResponse.redirect(url);
  }

  let accessToken: string | null = null;
  try {
    accessToken = (await getCookie("accessToken")) || null;
  } catch {
    accessToken = null;
  }

  let userRoles: UserRole[] = [];

  if (accessToken) {
    try {
      const verifiedToken = jwt.verify(
        accessToken,
        process.env.JWT_SECRET as string,
      ) as JwtPayload;

      userRoles = Array.isArray(verifiedToken.roles)
        ? (verifiedToken.roles as UserRole[])
        : verifiedToken.role
          ? [verifiedToken.role as UserRole]
          : [];
    } catch {
      await deleteCookie("accessToken");
      await deleteCookie("refreshToken");
      const loginUrl = new URL("/login", request.url);
      loginUrl.searchParams.set("redirect", pathname);
      return NextResponse.redirect(loginUrl);
    }
  }

  const routeOwner = getRouteOwner(pathname);
  const isAuth = isAuthRoute(pathname);

  // Rule 1: Logged-in user accessing /login or /register -> send to role dashboard
  if (accessToken && isAuth) {
    return NextResponse.redirect(
      new URL(getDefaultDashboardRoute(userRoles), request.url),
    );
  }

  // Rule 2: Public route
  if (routeOwner === null) {
    return NextResponse.next();
  }

  // Rule 3: Unauthenticated user accessing private route -> redirect to login with intended destination
  if (!accessToken) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("redirect", pathname + rawUrl.search);
    return NextResponse.redirect(loginUrl);
  }

  // Rule 4: Common protected route (/cart, /checkout, /my-profile)
  if (routeOwner === "COMMON") {
    return NextResponse.next();
  }

  // Rule 5: Role-specific protected route (/admin/*, /seller/*, /dashboard/*)
  if (!isValidRedirectForRole(pathname, userRoles)) {
    return NextResponse.redirect(
      new URL(getDefaultDashboardRoute(userRoles), request.url),
    );
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|favicon.ico|sitemap.xml|robots.txt|.well-known).*)",
  ],
};
