"use server";

import { serverFetch } from "@/lib/server-fetch";
import { UserInfo } from "@/types";
import { unstable_rethrow } from "next/navigation";
import { getCookie } from "./tokenHandlers";

export const getUserInfo = async (): Promise<{
  isAuthenticated: boolean;
  user?: UserInfo;
}> => {
  try {
    const token = await getCookie("accessToken");
    const refresh = await getCookie("refreshToken");
    if (!token && !refresh) {
      return { isAuthenticated: false };
    }

    const response = await serverFetch.get("/auth/me", {
      cache: "no-store",
    });

    if (!response.ok) {
      return { isAuthenticated: false };
    }

    const result = await response.json();
    if (!result.success || !result.data) {
      return { isAuthenticated: false };
    }

    return {
      isAuthenticated: true,
      user: result.data as UserInfo,
    };
  } catch (error: any) {
    unstable_rethrow(error);
    return { isAuthenticated: false };
  }
};
