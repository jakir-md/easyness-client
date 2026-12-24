"use server";

import { serverFetch } from "@/lib/server-fetch";
import { getCookie } from "@/services/auth/tokenHandlers";

export const getCart = async () => {
  try {
    const token = await getCookie("accessToken");
    const refresh = await getCookie("refreshToken");
    if (!token && !refresh) {
      return {
        success: true,
        data: {
          items: [],
          summary: {
            itemCount: 0,
            subtotal: 0,
            shippingFee: 0,
            freeShippingThreshold: 3000,
            totalAmount: 0,
          },
        },
      };
    }

    const response = await serverFetch.get("/cart", { cache: "no-store" });
    const result = await response.json();
    if (!response.ok) {
      return { success: false, message: result.message || "Failed to load cart", data: null };
    }
    return result;
  } catch (error: any) {
    return { success: false, message: error?.message || "Failed to load cart", data: null };
  }
};

export const addToCart = async (productId: string, quantity = 1) => {
  try {
    const response = await serverFetch.post("/cart", {
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ productId, quantity }),
    });
    const result = await response.json();
    if (!response.ok) {
      return {
        success: false,
        status: response.status,
        message: result.message || "Could not add to cart",
        data: null,
      };
    }
    return result;
  } catch (error: any) {
    return { success: false, message: error?.message || "Could not add to cart", data: null };
  }
};

export const updateCartItem = async (itemId: string, quantity: number) => {
  try {
    const response = await serverFetch.patch(`/cart/${itemId}`, {
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ quantity }),
    });
    const result = await response.json();
    if (!response.ok) {
      return { success: false, message: result.message || "Failed to update cart", data: null };
    }
    return result;
  } catch (error: any) {
    return { success: false, message: error?.message || "Failed to update cart", data: null };
  }
};

export const removeCartItem = async (itemId: string) => {
  try {
    const response = await serverFetch.delete(`/cart/${itemId}`);
    const result = await response.json();
    if (!response.ok) {
      return { success: false, message: result.message || "Failed to remove item", data: null };
    }
    return result;
  } catch (error: any) {
    return { success: false, message: error?.message || "Failed to remove item", data: null };
  }
};
