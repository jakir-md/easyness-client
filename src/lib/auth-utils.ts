export type UserRole = "ADMIN" | "SELLER" | "CUSTOMER";

export type RouteConfig = {
  exact: string[];
  patterns: RegExp[];
};

export const authRoutes: string[] = ["/login", "/register"];

export const commonProtectedRoutes: RouteConfig = {
  exact: ["/my-profile", "/cart", "/checkout"],
  patterns: [],
};

export const adminProtectedRoutes: RouteConfig = {
  exact: [],
  patterns: [/^\/admin/],
};

export const sellerProtectedRoutes: RouteConfig = {
  exact: [],
  patterns: [/^\/seller/],
};

export const customerProtectedRoutes: RouteConfig = {
  exact: [],
  patterns: [/^\/dashboard/],
};

export const isAuthRoute = (pathname: string): boolean => {
  return authRoutes.includes(pathname);
};

export const isRouteMatches = (
  pathname: string,
  routes: RouteConfig,
): boolean => {
  if (routes.exact.includes(pathname)) return true;
  return routes.patterns.some((pattern) => pattern.test(pathname));
};

export const getRouteOwner = (pathname: string): UserRole | "COMMON" | null => {
  if (isRouteMatches(pathname, adminProtectedRoutes)) return "ADMIN";
  if (isRouteMatches(pathname, sellerProtectedRoutes)) return "SELLER";
  if (isRouteMatches(pathname, customerProtectedRoutes)) return "CUSTOMER";
  if (isRouteMatches(pathname, commonProtectedRoutes)) return "COMMON";
  return null;
};

const ROLE_PRIORITY: UserRole[] = ["ADMIN", "SELLER", "CUSTOMER"];

export const getDefaultDashboardRoute = (roles: UserRole[] = []): string => {
  for (const role of ROLE_PRIORITY) {
    if (roles.includes(role)) {
      switch (role) {
        case "ADMIN":
          return "/admin/dashboard";
        case "SELLER":
          return "/seller/dashboard";
        case "CUSTOMER":
          return "/dashboard";
      }
    }
  }
  return "/";
};

export const isValidRedirectForRole = (
  redirectPath: string,
  roles: UserRole[] = [],
): boolean => {
  if (!redirectPath || !redirectPath.startsWith("/") || redirectPath.startsWith("//")) {
    return false;
  }

  const pathnameOnly = redirectPath.split(/[?#]/)[0] || "/";
  if (isAuthRoute(pathnameOnly) || pathnameOnly === "/open-shop") {
    return false;
  }

  const routeOwner = getRouteOwner(pathnameOnly);
  if (routeOwner === null || routeOwner === "COMMON") {
    return true;
  }
  if (routeOwner === "CUSTOMER" && roles.includes("SELLER")) {
    return true;
  }
  return roles.includes(routeOwner);
};
