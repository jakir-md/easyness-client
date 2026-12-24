import ProductDetailClient from "@/components/modules/storefront/ProductDetailClient";
import { getProductBySlug } from "@/services/product/product.services";
import { notFound } from "next/navigation";

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const res = await getProductBySlug(slug);

  if (!res?.success || !res?.data) {
    notFound();
  }

  return <ProductDetailClient product={res.data} />;
}
