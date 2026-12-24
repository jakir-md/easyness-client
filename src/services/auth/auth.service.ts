"use server";

import { verifyAccessToken } from "@/lib/jwtHandlers";
import { serverFetch } from "@/lib/server-fetch";
import { parse } from "cookie";
import { deleteCookie, getCookie, setCookie } from "./tokenHandlers";

export async function getNewAccessToken() {
  try {
    const accessToken = await getCookie("accessToken");
    const refreshToken = await getCookie("refreshToken");

    if (!accessToken && !refreshToken) {
      return { tokenRefreshed: false };
    }

    if (accessToken) {
      const verifiedToken = await verifyAccessToken(accessToken);
      if (verifiedToken.success) {
        return { tokenRefreshed: false };
      }
    }

    if (!refreshToken) {
      return { tokenRefreshed: false };
    }

    const response = await serverFetch.post("/auth/refresh-token", {
      headers: {
        Cookie: `refreshToken=${refreshToken}`,
      },
    });

    const result = await response.json();
    if (!response.ok || !result.success) {
      return { tokenRefreshed: false, success: false };
    }

    const setCookieHeaders = response.headers.getSetCookie();
    let accessTokenObject: Record<string, string | undefined> | null = null;
    let refreshTokenObject: Record<string, string | undefined> | null = null;

    for (const cookieStr of setCookieHeaders || []) {
      const parsed = parse(cookieStr);
      if (parsed.accessToken) accessTokenObject = parsed;
      if (parsed.refreshToken) refreshTokenObject = parsed;
    }

    if (!accessTokenObject?.accessToken || !refreshTokenObject?.refreshToken) {
      return { tokenRefreshed: false, success: false };
    }

    const isProd = process.env.NODE_ENV === "production";

    await deleteCookie("accessToken");
    await setCookie("accessToken", accessTokenObject.accessToken, {
      secure: isProd,
      httpOnly: true,
      maxAge: parseInt(accessTokenObject["Max-Age"] || "1800", 10),
      path: "/",
      sameSite: isProd ? "none" : "lax",
    });

    await deleteCookie("refreshToken");
    await setCookie("refreshToken", refreshTokenObject.refreshToken, {
      secure: isProd,
      httpOnly: true,
      maxAge: parseInt(refreshTokenObject["Max-Age"] || "604800", 10),
      path: "/",
      sameSite: isProd ? "none" : "lax",
    });

    return {
      tokenRefreshed: true,
      success: true,
      message: "Token refreshed successfully",
    };
  } catch (error: any) {
    return {
      tokenRefreshed: false,
      success: false,
      message: error?.message || "Token refresh failed",
    };
  }
}
