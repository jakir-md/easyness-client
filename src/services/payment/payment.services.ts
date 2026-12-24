"use server";

import { serverFetch } from "@/lib/server-fetch";

export const getAllAdminPayments = async (queryString = "") => {
  try {
    const response = await serverFetch.get(
      `/order-payment/all${queryString ? `?${queryString}` : ""}`,
      { cache: "no-store" },
    );
    const result = await response.json();
    if (!response.ok) {
      return { success: false, message: result.message || "Failed to fetch payments", data: null, meta: null };
    }
    return result;
  } catch (error: any) {
    return { success: false, message: error?.message || "Failed to fetch payments", data: null, meta: null };
  }
};
