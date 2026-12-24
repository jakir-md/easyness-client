import ShopStorefrontClient from "@/components/modules/storefront/ShopStorefrontClient";
import { queryStringFormatter } from "@/lib/formatters/queryStringFormatters";
import { getShopBySlug } from "@/services/shop/shop.services";
import { notFound } from "next/navigation";

type SearchParams = Promise<{ [key: string]: string | string[] | undefined }>;

export default async function ShopLandingPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: SearchParams;
}) {
  const { slug } = await params;
  const sp = await searchParams;

  const sortBy = (sp.sortBy as string) || "createdAt";
  const sortOrder = (sp.sortOrder as string) || "desc";

  let sortKey = "newest";
  if (sortBy === "price" && sortOrder === "asc") sortKey = "price_asc";
  else if (sortBy === "price" && sortOrder === "desc") sortKey = "price_desc";
  else if (sortBy === "soldCount") sortKey = "popular";

  const query = queryStringFormatter({
    page: (sp.page as string) || "1",
    limit: (sp.limit as string) || "12",
    category: sp.category as string | undefined,
    searchTerm: sp.searchTerm as string | undefined,
    sortBy,
    sortOrder,
  });

  const res = await getShopBySlug(slug, query);

  if (!res?.success || !res?.data?.shop) {
    notFound();
  }

  return (
    <ShopStorefrontClient
      shop={res.data.shop}
      categories={res.data.categories || []}
      products={res.data.products || []}
      meta={res.meta || { page: 1, limit: 9, total: 0, totalPages: 1 }}
      initialFilters={{
        category: (sp.category as string) || "",
        searchTerm: (sp.searchTerm as string) || "",
        sort: sortKey,
      }}
    />
  );
}
