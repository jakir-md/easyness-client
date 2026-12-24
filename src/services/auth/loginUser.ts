"use server";

import {
  getDefaultDashboardRoute,
  isValidRedirectForRole,
  UserRole,
} from "@/lib/auth-utils";
import { serverFetch } from "@/lib/server-fetch";
import { parse } from "cookie";
import jwt, { JwtPayload } from "jsonwebtoken";
import { revalidateTag } from "next/cache";
import { redirect } from "next/navigation";
import { clearAuthCookies, setCookie } from "./tokenHandlers";

export type LoginStep = "IDENTIFIER" | "PASSWORD" | "OTP" | "REQUEST_OTP";

async function persistCookiesFromResponse(res: Response) {
  const setCookieHeaders = res.headers.getSetCookie();
  let accessTokenObj: Record<string, string | undefined> | null = null;
  let refreshTokenObj: Record<string, string | undefined> | null = null;

  for (const cookieStr of setCookieHeaders || []) {
    const parsed = parse(cookieStr);
    if (parsed.accessToken) accessTokenObj = parsed;
    if (parsed.refreshToken) refreshTokenObj = parsed;
  }

  if (!accessTokenObj?.accessToken || !refreshTokenObj?.refreshToken) {
    throw new Error("Authentication cookies were not returned by the server");
  }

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

  const verified = jwt.verify(
    accessTokenObj.accessToken,
    process.env.JWT_SECRET as string,
  ) as JwtPayload;

  const roles: UserRole[] = Array.isArray(verified.roles)
    ? verified.roles
    : verified.role
      ? [verified.role]
      : ["CUSTOMER"];

  revalidateTag("user-info", { expire: 0 });
  return roles;
}

export const loginUser = async (_prevState: any, formData: FormData) => {
  const redirectTo = formData.get("redirect")?.toString() || null;
  const step = (formData.get("step")?.toString() || "IDENTIFIER") as LoginStep;
  const identifier = (
    formData.get("identifier")?.toString() ||
    formData.get("email")?.toString() ||
    ""
  )
    .trim()
    .toLowerCase();
  const password = formData.get("password")?.toString();
  const otp = formData.get("otp")?.toString()?.trim();

  if (!identifier || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(identifier)) {
    return {
      success: false,
      message: "Please enter a valid email address",
    };
  }

  if (step === "PASSWORD" && !password) {
    return {
      success: false,
      message: "Password is required",
    };
  }

  if (step === "OTP" && (!otp || otp.length !== 6)) {
    return {
      success: false,
      message: "Please enter the 6-digit verification code sent to your email",
    };
  }

  try {
    const res = await serverFetch.post("/auth/login", {
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        step,
        identifier,
        ...(password ? { password } : {}),
        ...(otp ? { otp } : {}),
      }),
    });

    const result = await res.json();

    // Case 1: Backend instructs frontend to proceed to PASSWORD or OTP step
    if (res.ok && result?.data?.nextStep) {
      return {
        success: true,
        nextStep: result.data.nextStep as "PASSWORD" | "OTP",
        message: result.message || "",
      };
    }

    if (!res.ok || !result.success) {
      return {
        success: false,
        message: result.message || "Login failed. Please try again.",
      };
    }

    // Case 2: Login complete — persist HTTP-only cookies and redirect by role
    const roles = await persistCookiesFromResponse(res);

    const target =
      redirectTo && isValidRedirectForRole(redirectTo, roles)
        ? redirectTo
        : getDefaultDashboardRoute(roles);

    redirect(target);
  } catch (error: any) {
    if (error?.digest?.startsWith("NEXT_REDIRECT")) {
      throw error;
    }

    return {
      success: false,
      message: error?.message || "Login failed. Please try again.",
    };
  }
};

export const googleLoginUser = async (
  idToken: string,
  redirectTo: string | null = null,
) => {
  try {
    const res = await serverFetch.post("/auth/google-login", {
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ idToken }),
    });

    const result = await res.json();
    if (!res.ok || !result.success) {
      return {
        success: false,
        message: result.message || "Google sign-in failed",
      };
    }

    const roles = await persistCookiesFromResponse(res);

    const target =
      redirectTo && isValidRedirectForRole(redirectTo, roles)
        ? redirectTo
        : getDefaultDashboardRoute(roles);

    redirect(target);
  } catch (error: any) {
    if (error?.digest?.startsWith("NEXT_REDIRECT")) {
      throw error;
    }

    return {
      success: false,
      message: error?.message || "Google sign-in failed",
    };
  }
};
