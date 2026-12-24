"use server";

import {
  getDefaultDashboardRoute,
  isValidRedirectForRole,
  UserRole,
} from "@/lib/auth-utils";
import { serverFetch } from "@/lib/server-fetch";
import { zodValidator } from "@/lib/zodValidator";
import { registerValidationSchema } from "@/zod/auth.validation";
import { parse } from "cookie";
import { revalidateTag } from "next/cache";
import { redirect } from "next/navigation";
import { clearAuthCookies, setCookie } from "./tokenHandlers";

export const registerUser = async (_prevState: any, formData: FormData) => {
  const redirectTo = formData.get("redirect")?.toString() || null;
  const rawPayload = {
    name: formData.get("name")?.toString() || "",
    email: formData.get("email")?.toString() || "",
    password: formData.get("password")?.toString() || "",
    phone: formData.get("phone")?.toString() || "",
    role: (formData.get("role")?.toString() || "CUSTOMER") as
      | "CUSTOMER"
      | "SELLER",
    shopName: formData.get("shopName")?.toString() || "",
    shopBio: formData.get("shopBio")?.toString() || "",
  };

  const validated = zodValidator(rawPayload, registerValidationSchema);
  if (!validated.success) {
    return {
      success: false,
      errors: validated.errors,
      message: "Please review the form errors",
      inputs: {
        name: rawPayload.name,
        email: rawPayload.email,
        phone: rawPayload.phone,
        role: rawPayload.role,
        shopName: rawPayload.shopName,
        shopBio: rawPayload.shopBio,
      },
    };
  }

  try {
    const res = await serverFetch.post("/auth/register", {
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(validated.data),
    });

    const result = await res.json();
    if (!res.ok || !result.success) {
      return {
        success: false,
        message: result.message || "Registration failed",
        inputs: {
          name: rawPayload.name,
          email: rawPayload.email,
          phone: rawPayload.phone,
          role: rawPayload.role,
          shopName: rawPayload.shopName,
        },
      };
    }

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
    const role: UserRole = result.data?.user?.role || rawPayload.role;
    const target =
      redirectTo && isValidRedirectForRole(redirectTo, [role])
        ? redirectTo
        : getDefaultDashboardRoute([role]);
    redirect(target);
  } catch (error: any) {
    if (error?.digest?.startsWith("NEXT_REDIRECT")) {
      throw error;
    }

    return {
      success: false,
      message: error?.message || "Registration failed. Please try again.",
      inputs: {
        name: rawPayload.name,
        email: rawPayload.email,
        phone: rawPayload.phone,
        role: rawPayload.role,
        shopName: rawPayload.shopName,
      },
    };
  }
};
