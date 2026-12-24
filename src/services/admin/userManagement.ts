"use server";

import { serverFetch } from "@/lib/server-fetch";

export const getAllManagedUsers = async (query: string) => {
  try {
    const response = await serverFetch.get(`/manage-users?${query}`, {
      cache: "no-store",
    });
    const result = await response.json();
    if (!response.ok) {
      return { success: false, message: result.message || "Failed to fetch users", data: null, meta: null };
    }
    return result;
  } catch (error: any) {
    return { success: false, message: error?.message || "Failed to fetch users", data: null, meta: null };
  }
};

export const updateUserRole = async (
  userId: string,
  role: "CUSTOMER" | "SELLER" | "ADMIN",
) => {
  try {
    const response = await serverFetch.patch(`/manage-users/${userId}/role`, {
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ role }),
    });
    const result = await response.json();
    if (!response.ok) {
      return { success: false, message: result.message || "Failed to update role", data: null };
    }
    return result;
  } catch (error: any) {
    return { success: false, message: error?.message || "Failed to update role", data: null };
  }
};

export const updateUserStatus = async (
  userId: string,
  status: "ACTIVE" | "BLOCKED",
) => {
  try {
    const response = await serverFetch.patch(`/manage-users/${userId}/status`, {
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    const result = await response.json();
    if (!response.ok) {
      return { success: false, message: result.message || "Failed to update status", data: null };
    }
    return result;
  } catch (error: any) {
    return { success: false, message: error?.message || "Failed to update status", data: null };
  }
};
