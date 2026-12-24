"use server";

import { publicServerFetch, serverFetch } from "@/lib/server-fetch";
import { revalidateTag } from "next/cache";

export const getBanners = async (
  includeInactive = false,
  position?: "HERO" | "PROMO_BOTTOM",
) => {
  try {
    const params = new URLSearchParams();
    if (includeInactive) params.set("includeInactive", "true");
    if (position) params.set("position", position);
    const qs = params.toString();
    const endpoint = `/banners${qs ? `?${qs}` : ""}`;

    const response = includeInactive
      ? await serverFetch.get(endpoint, { cache: "no-store" })
      : await publicServerFetch.get(endpoint, { cache: "no-store" });

    const result = await response.json();
    if (!response.ok) {
      return { success: false, message: result.message || "Failed to load banners", data: [] };
    }
    return result;
  } catch (error: any) {
    return { success: false, message: error?.message || "Failed to load banners", data: [] };
  }
};

export const createBanner = async (payload: {
  title: string;
  subtitle?: string;
  imageUrl: string;
  linkUrl: string;
  ctaLabel?: string;
  position?: "HERO" | "PROMO_BOTTOM";
  sortOrder?: number;
  isActive?: boolean;
}) => {
  try {
    const response = await serverFetch.post("/banners", {
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const result = await response.json();
    if (!response.ok) {
      return { success: false, message: result.message || "Failed to create banner", data: null };
    }
    revalidateTag("banners", { expire: 0 });
    return result;
  } catch (error: any) {
    return { success: false, message: error?.message || "Failed to create banner", data: null };
  }
};

export const updateBanner = async (id: string, payload: Record<string, any>) => {
  try {
    const response = await serverFetch.patch(`/banners/${id}`, {
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const result = await response.json();
    if (!response.ok) {
      return { success: false, message: result.message || "Failed to update banner", data: null };
    }
    revalidateTag("banners", { expire: 0 });
    return result;
  } catch (error: any) {
    return { success: false, message: error?.message || "Failed to update banner", data: null };
  }
};

export const deleteBanner = async (id: string) => {
  try {
    const response = await serverFetch.delete(`/banners/${id}`);
    const result = await response.json();
    if (!response.ok) {
      return { success: false, message: result.message || "Failed to delete banner", data: null };
    }
    revalidateTag("banners", { expire: 0 });
    return result;
  } catch (error: any) {
    return { success: false, message: error?.message || "Failed to delete banner", data: null };
  }
};
