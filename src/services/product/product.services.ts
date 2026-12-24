"use server";

import { publicServerFetch, serverFetch } from "@/lib/server-fetch";
import { revalidateTag } from "next/cache";

export const getProducts = async (queryString = "") => {
  try {
    const endpoint = `/products${queryString ? `?${queryString}` : ""}`;
    const response = await publicServerFetch.get(endpoint, {
      cache: "no-store",
    });
    const result = await response.json();
    if (!response.ok) {
      return { success: false, message: result.message || "Failed to fetch products", data: [], meta: null };
    }
    return result;
  } catch (error: any) {
    return { success: false, message: error?.message || "Failed to fetch products", data: [], meta: null };
  }
};

export const getFeaturedProducts = async () => {
  try {
    const response = await publicServerFetch.get(
      "/products?featured=true&limit=6",
      {
        cache: "force-cache",
        next: { tags: ["products"] },
      },
    );
    const result = await response.json();
    if (!response.ok) return { success: false, data: [] };
    return result;
  } catch {
    return { success: false, data: [] };
  }
};

export const getProductBySlug = async (slugOrId: string) => {
  try {
    const response = await publicServerFetch.get(`/products/${slugOrId}`, {
      cache: "no-store",
    });
    const result = await response.json();
    if (!response.ok) {
      return { success: false, message: result.message || "Product not found", data: null };
    }
    return result;
  } catch (error: any) {
    return { success: false, message: error?.message || "Product not found", data: null };
  }
};

export const getSellerProducts = async (queryString = "") => {
  try {
    const endpoint = `/products/seller${queryString ? `?${queryString}` : ""}`;
    const response = await serverFetch.get(endpoint, { cache: "no-store" });
    const result = await response.json();
    if (!response.ok) {
      return { success: false, message: result.message || "Failed to fetch products", data: [], meta: null };
    }
    return result;
  } catch (error: any) {
    return { success: false, message: error?.message || "Failed to fetch products", data: [], meta: null };
  }
};

export const getAdminProducts = async (queryString = "") => {
  try {
    const endpoint = `/products/admin/all${queryString ? `?${queryString}` : ""}`;
    const response = await serverFetch.get(endpoint, { cache: "no-store" });
    const result = await response.json();
    if (!response.ok) {
      return { success: false, message: result.message || "Failed to fetch products", data: [], meta: null };
    }
    return result;
  } catch (error: any) {
    return { success: false, message: error?.message || "Failed to fetch products", data: [], meta: null };
  }
};

export const createProduct = async (payload: Record<string, any>) => {
  try {
    const response = await serverFetch.post("/products", {
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const result = await response.json();
    if (!response.ok) {
      return { success: false, message: result.message || "Failed to create product", data: null };
    }
    revalidateTag("products", { expire: 0 });
    return result;
  } catch (error: any) {
    return { success: false, message: error?.message || "Failed to create product", data: null };
  }
};

export const updateProduct = async (id: string, payload: Record<string, any>) => {
  try {
    const response = await serverFetch.patch(`/products/${id}`, {
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const result = await response.json();
    if (!response.ok) {
      return { success: false, message: result.message || "Failed to update product", data: null };
    }
    revalidateTag("products", { expire: 0 });
    return result;
  } catch (error: any) {
    return { success: false, message: error?.message || "Failed to update product", data: null };
  }
};

export const deleteProduct = async (id: string) => {
  try {
    const response = await serverFetch.delete(`/products/${id}`);
    const result = await response.json();
    if (!response.ok) {
      return { success: false, message: result.message || "Failed to delete product", data: null };
    }
    revalidateTag("products", { expire: 0 });
    return result;
  } catch (error: any) {
    return { success: false, message: error?.message || "Failed to delete product", data: null };
  }
};
