"use server";

import { serverFetch } from "@/lib/server-fetch";

export const getMyAddresses = async () => {
  try {
    const response = await serverFetch.get("/address", { cache: "no-store" });
    const result = await response.json();
    if (!response.ok) {
      return { success: false, message: result.message || "Failed to fetch addresses", data: [] };
    }
    return result;
  } catch (error: any) {
    return { success: false, message: error?.message || "Failed to fetch addresses", data: [] };
  }
};

export const createAddress = async (payload: Record<string, any>) => {
  try {
    const response = await serverFetch.post("/address", {
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const result = await response.json();
    if (!response.ok) {
      return { success: false, message: result.message || "Failed to save address", data: null };
    }
    return result;
  } catch (error: any) {
    return { success: false, message: error?.message || "Failed to save address", data: null };
  }
};

export const updateAddress = async (id: string, payload: Record<string, any>) => {
  try {
    const response = await serverFetch.patch(`/address/${id}`, {
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const result = await response.json();
    if (!response.ok) {
      return { success: false, message: result.message || "Failed to update address", data: null };
    }
    return result;
  } catch (error: any) {
    return { success: false, message: error?.message || "Failed to update address", data: null };
  }
};

export const deleteAddress = async (id: string) => {
  try {
    const response = await serverFetch.delete(`/address/${id}`);
    const result = await response.json();
    if (!response.ok) {
      return { success: false, message: result.message || "Failed to delete address", data: null };
    }
    return result;
  } catch (error: any) {
    return { success: false, message: error?.message || "Failed to delete address", data: null };
  }
};
