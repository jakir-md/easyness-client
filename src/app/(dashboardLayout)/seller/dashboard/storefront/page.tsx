import SellerStorefrontClient from "@/components/modules/seller/SellerStorefrontClient";
import { getMyShopStorefront } from "@/services/shop/shop.services";
import { redirect } from "next/navigation";

export default async function SellerStorefrontPage() {
  const res = await getMyShopStorefront();
  if (!res?.success || !res?.data) {
    redirect("/seller/dashboard");
  }
  return <SellerStorefrontClient storefront={res.data} />;
}
