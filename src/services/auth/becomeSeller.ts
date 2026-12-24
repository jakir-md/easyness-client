"use server";

import { serverFetch } from "@/lib/server-fetch";
import { parse } from "cookie";
import { revalidateTag } from "next/cache";
import { redirect } from "next/navigation";
import { clearAuthCookies, setCookie } from "./tokenHandlers";

export const becomeSellerAction = async (payload: {
  shopName: string;
  phone?: string;
  shopBio?: string;
  shopBannerUrl?: string;
  shopLogoUrl?: string;
}) => {
  try {
    const res = await serverFetch.post("/auth/become-seller", {
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    const result = await res.json();
    if (!res.ok || !result.success) {
      return {
        success: false,
        message: result.message || "Could not open your seller shop",
      };
    }

    // Persist newly issued SELLER accessToken & refreshToken cookies
    const setCookieHeaders = res.headers.getSetCookie();
    let accessTokenObj: Record<string, string | undefined> | null = null;
    let refreshTokenObj: Record<string, string | undefined> | null = null;

    for (const cookieStr of setCookieHeaders || []) {
      const parsed = parse(cookieStr);
      if (parsed.accessToken) accessTokenObj = parsed;
      if (parsed.refreshToken) refreshTokenObj = parsed;
    }

    if (accessTokenObj?.accessToken && refreshTokenObj?.refreshToken) {
      const isProd = process.env.NODE_ENV === "production";
      await clearAuthCookies();

      await setCookie("accessToken", accessTokenObj.accessToken, {
        secure: isProd,
        httpOnly: true,
        maxAge: parseInt(accessTokenObj["Max-Age"] || "1800", 10),
        path: "/",
        sameSite: isProd ? "none" : "lax",
      });

      await setCookie("refreshToken", refreshTokenObj.refreshToken, {
        secure: isProd,
        httpOnly: true,
        maxAge: parseInt(refreshTokenObj["Max-Age"] || "604800", 10),
        path: "/",
        sameSite: isProd ? "none" : "lax",
      });
    }

    revalidateTag("user-info", { expire: 0 });
    revalidateTag("shops", { expire: 0 });
    redirect("/seller/dashboard");
  } catch (error: any) {
    if (error?.digest?.startsWith("NEXT_REDIRECT")) {
      throw error;
    }

    return {
      success: false,
      message: error?.message || "Could not open your seller shop",
    };
  }
};
