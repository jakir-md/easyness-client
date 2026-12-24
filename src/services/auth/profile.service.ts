"use server";

import { serverFetch } from "@/lib/server-fetch";
import { revalidateTag } from "next/cache";

export const updateProfile = async (payload: {
  name?: string;
  phone?: string;
  avatarUrl?: string;
  shopName?: string;
  shopBio?: string;
}) => {
  try {
    const response = await serverFetch.patch("/auth/profile", {
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const result = await response.json();
    if (!response.ok) {
      return { success: false, message: result.message || "Update failed", data: null };
    }
    revalidateTag("user-info", { expire: 0 });
    return result;
  } catch (error: any) {
    return { success: false, message: error?.message || "Update failed", data: null };
  }
};

export const changePassword = async (payload: {
  currentPassword: string;
  newPassword: string;
}) => {
  try {
    const response = await serverFetch.patch("/auth/change-password", {
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const result = await response.json();
    if (!response.ok) {
      return { success: false, message: result.message || "Failed to update password", data: null };
    }
    return result;
  } catch (error: any) {
    return { success: false, message: error?.message || "Failed to update password", data: null };
  }
};
