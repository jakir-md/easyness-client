"use server";

import { serverFetch } from "@/lib/server-fetch";

export const submitProductReview = async (payload: {
  productId: string;
  rating: number;
  comment: string;
}) => {
  try {
    const response = await serverFetch.post("/reviews", {
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const result = await response.json();
    if (!response.ok) {
      return { success: false, message: result.message || "Could not submit review", data: null };
    }
    return result;
  } catch (error: any) {
    return { success: false, message: error?.message || "Could not submit review", data: null };
  }
};
