"use server";

import { serverFetch } from "@/lib/server-fetch";

export const createCheckoutOrder = async (payload: Record<string, any>) => {
  try {
    const response = await serverFetch.post("/order/checkout", {
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const result = await response.json();
    if (!response.ok) {
      return { success: false, message: result.message || "Checkout failed", data: null };
    }
    return result;
  } catch (error: any) {
    return { success: false, message: error?.message || "Checkout failed", data: null };
  }
};

export const retryOrderPayment = async (orderId: string) => {
  try {
    const response = await serverFetch.post(`/order/${orderId}/retry-payment`);
    const result = await response.json();
    if (!response.ok) {
      return { success: false, message: result.message || "Could not restart payment", data: null };
    }
    return result;
  } catch (error: any) {
    return { success: false, message: error?.message || "Could not restart payment", data: null };
  }
};

export const getMyOrders = async (queryString = "") => {
  try {
    const response = await serverFetch.get(
      `/order/my-orders${queryString ? `?${queryString}` : ""}`,
      { cache: "no-store" },
    );
    const result = await response.json();
    if (!response.ok) {
      return { success: false, message: result.message || "Failed to fetch orders", data: [], meta: null };
    }
    return result;
  } catch (error: any) {
    return { success: false, message: error?.message || "Failed to fetch orders", data: [], meta: null };
  }
};

export const getSellerOrders = async (queryString = "") => {
  try {
    const response = await serverFetch.get(
      `/order/seller-orders${queryString ? `?${queryString}` : ""}`,
      { cache: "no-store" },
    );
    const result = await response.json();
    if (!response.ok) {
      return { success: false, message: result.message || "Failed to fetch seller orders", data: [], meta: null };
    }
    return result;
  } catch (error: any) {
    return { success: false, message: error?.message || "Failed to fetch seller orders", data: [], meta: null };
  }
};

export const getAllAdminOrders = async (queryString = "") => {
  try {
    const response = await serverFetch.get(
      `/order/all${queryString ? `?${queryString}` : ""}`,
      { cache: "no-store" },
    );
    const result = await response.json();
    if (!response.ok) {
      return { success: false, message: result.message || "Failed to fetch orders", data: [], meta: null };
    }
    return result;
  } catch (error: any) {
    return { success: false, message: error?.message || "Failed to fetch orders", data: [], meta: null };
  }
};

export const getOrderById = async (orderId: string) => {
  try {
    const response = await serverFetch.get(`/order/${orderId}`, {
      cache: "no-store",
    });
    const result = await response.json();
    if (!response.ok) {
      return { success: false, message: result.message || "Order not found", data: null };
    }
    return result;
  } catch (error: any) {
    return { success: false, message: error?.message || "Order not found", data: null };
  }
};

export const updateOrderStatus = async (
  orderId: string,
  status: "CONFIRMED" | "SHIPPED" | "DELIVERED" | "CANCELLED",
  trackingNote?: string,
) => {
  try {
    const response = await serverFetch.patch(`/order/${orderId}/status`, {
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status, trackingNote }),
    });
    const result = await response.json();
    if (!response.ok) {
      return { success: false, message: result.message || "Status update failed", data: null };
    }
    return result;
  } catch (error: any) {
    return { success: false, message: error?.message || "Status update failed", data: null };
  }
};
