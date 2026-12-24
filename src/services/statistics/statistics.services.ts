"use server";

import { serverFetch } from "@/lib/server-fetch";

export const getCustomerStats = async () => {
  try {
    const response = await serverFetch.get("/statistics/customer", {
      cache: "no-store",
    });
    const result = await response.json();
    if (!response.ok) return { success: false, data: null };
    return result;
  } catch {
    return { success: false, data: null };
  }
};

export const getSellerStats = async () => {
  try {
    const response = await serverFetch.get("/statistics/seller", {
      cache: "no-store",
    });
    const result = await response.json();
    if (!response.ok) return { success: false, data: null };
    return result;
  } catch {
    return { success: false, data: null };
  }
};

export const getAdminStats = async () => {
  try {
    const response = await serverFetch.get("/statistics/admin", {
      cache: "no-store",
    });
    const result = await response.json();
    if (!response.ok) return { success: false, data: null };
    return result;
  } catch {
    return { success: false, data: null };
  }
};
