"use server";

import { publicServerFetch, serverFetch } from "@/lib/server-fetch";
import { revalidateTag } from "next/cache";

export const getCategories = async (includeInactive = false) => {
  try {
    const endpoint = `/categories${includeInactive ? "?includeInactive=true" : ""}`;
    const response = includeInactive
      ? await serverFetch.get(endpoint, { cache: "no-store" })
      : await publicServerFetch.get(endpoint, {
          cache: "no-store",
        });
    const result = await response.json();
    if (!response.ok) {
      return { success: false, message: result.message || "Failed to fetch categories", data: [] };
    }
    return result;
  } catch (error: any) {
    return { success: false, message: error?.message || "Failed to fetch categories", data: [] };
  }
};

export const getSellerCategories = async () => {
  try {
    const response = await serverFetch.get("/categories/seller", {
      cache: "no-store",
    });
    const result = await response.json();
    if (!response.ok) {
      return { success: false, message: result.message || "Failed to fetch your categories", data: [] };
    }
    return result;
  } catch (error: any) {
    return { success: false, message: error?.message || "Failed to fetch your categories", data: [] };
  }
};

export const createCategory = async (payload: {
  name: string;
  description?: string;
  imageUrl?: string;
  isActive?: boolean;
}) => {
  try {
    const response = await serverFetch.post("/categories", {
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const result = await response.json();
    if (!response.ok) {
      return { success: false, message: result.message || "Failed to create category", data: null };
    }
    revalidateTag("categories", { expire: 0 });
    return result;
  } catch (error: any) {
    return { success: false, message: error?.message || "Failed to create category", data: null };
  }
};

export const updateCategory = async (
  id: string,
  payload: {
    name?: string;
    description?: string;
    imageUrl?: string;
    isActive?: boolean;
  },
) => {
  try {
    const response = await serverFetch.patch(`/categories/${id}`, {
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const result = await response.json();
    if (!response.ok) {
      return { success: false, message: result.message || "Failed to update category", data: null };
    }
    revalidateTag("categories", { expire: 0 });
    return result;
  } catch (error: any) {
    return { success: false, message: error?.message || "Failed to update category", data: null };
  }
};

export const deleteCategory = async (id: string) => {
  try {
    const response = await serverFetch.delete(`/categories/${id}`);
    const result = await response.json();
    if (!response.ok) {
      return { success: false, message: result.message || "Failed to delete category", data: null };
    }
    revalidateTag("categories", { expire: 0 });
    return result;
  } catch (error: any) {
    return { success: false, message: error?.message || "Failed to delete category", data: null };
  }
};
