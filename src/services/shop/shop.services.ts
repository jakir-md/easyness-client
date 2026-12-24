"use server";

import { publicServerFetch, serverFetch } from "@/lib/server-fetch";
import { revalidateTag } from "next/cache";

export const getPublicShops = async (
  limit = 12,
  page = 1,
  searchTerm = "",
) => {
  try {
    const params = new URLSearchParams({
      page: String(page),
      limit: String(limit),
    });
    if (searchTerm.trim()) params.set("searchTerm", searchTerm.trim());

    const response = await publicServerFetch.get(
      `/shops?${params.toString()}`,
      { cache: "no-store" },
    );
    const result = await response.json();
    if (!response.ok) return { success: false, data: [], meta: null };
    return result;
  } catch {
    return { success: false, data: [], meta: null };
  }
};

export const getShopBySlug = async (shopSlug: string, queryString = "") => {
  try {
    const endpoint = `/shops/${encodeURIComponent(shopSlug)}${queryString ? `?${queryString}` : ""}`;
    const response = await publicServerFetch.get(endpoint, {
      cache: "no-store",
    });
    const result = await response.json();
    if (!response.ok) {
      return { success: false, message: result.message || "Shop not found", data: null, meta: null };
    }
    return result;
  } catch (error: any) {
    return { success: false, message: error?.message || "Shop not found", data: null, meta: null };
  }
};

export const getMyShopStorefront = async () => {
  try {
    const response = await serverFetch.get("/shops/me/storefront", {
      cache: "no-store",
    });
    const result = await response.json();
    if (!response.ok) {
      return { success: false, message: result.message || "Could not load storefront", data: null };
    }
    return result;
  } catch (error: any) {
    return { success: false, message: error?.message || "Could not load storefront", data: null };
  }
};

export const updateMyShopStorefront = async (payload: {
  shopName: string;
  shopSlug?: string;
  shopBio?: string;
  shopLogoUrl?: string;
  shopBannerUrl?: string;
  shopBannerTitle?: string;
  shopBannerSubtitle?: string;
}) => {
  try {
    const response = await serverFetch.patch("/shops/me/storefront", {
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const result = await response.json();
    if (!response.ok) {
      return { success: false, message: result.message || "Could not save storefront", data: null };
    }
    revalidateTag("shops", { expire: 0 });
    return result;
  } catch (error: any) {
    return { success: false, message: error?.message || "Could not save storefront", data: null };
  }
};
