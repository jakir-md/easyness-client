import ShopsDirectoryClient from "@/components/modules/storefront/ShopsDirectoryClient";
import { getPublicShops } from "@/services/shop/shop.services";
import { PaginationMeta, ShopSummary } from "@/types";
import { Metadata } from "next";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Clothing Shops Directory",
};

export default async function ShopsDirectoryPage() {
  const res = await getPublicShops(4, 1);
  const shops: ShopSummary[] = res?.data || [];
  const meta: PaginationMeta = res?.meta || {
    page: 1,
    limit: 4,
    total: shops.length,
    totalPages: 1,
  };

  return <ShopsDirectoryClient initialShops={shops} initialMeta={meta} />;
}
