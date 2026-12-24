import ProductsManagementClient from "@/components/modules/seller/ProductsManagementClient";
import { queryStringFormatter } from "@/lib/formatters/queryStringFormatters";
import {
  getCategories,
  getSellerCategories,
} from "@/services/category/category.services";
import { getSellerProducts } from "@/services/product/product.services";

type SearchParams = Promise<{ [key: string]: string | string[] | undefined }>;

export default async function SellerProductsPage(props: {
  searchParams: SearchParams;
}) {
  const sp = await props.searchParams;
  const query = queryStringFormatter({
    page: (sp.page as string) || "1",
    limit: (sp.limit as string) || "10",
    searchTerm: sp.searchTerm as string | undefined,
    sortBy: sp.sortBy as string | undefined,
    sortOrder: sp.sortOrder as string | undefined,
  });

  const [prodRes, sellerCatRes, allCatRes] = await Promise.all([
    getSellerProducts(query),
    getSellerCategories(),
    getCategories(false),
  ]);

  const sellerCategories = sellerCatRes?.data || [];
  const globalCategories = (allCatRes?.data || []).filter(
    (c: any) => !c.sellerId,
  );
  const seenIds = new Set<string>();
  const categories = [...sellerCategories, ...globalCategories].filter(
    (c: any) => {
      if (seenIds.has(c.id)) return false;
      seenIds.add(c.id);
      return true;
    },
  );

  return (
    <ProductsManagementClient
      products={prodRes?.data || []}
      meta={prodRes?.meta || { page: 1, limit: 10, total: 0, totalPages: 1 }}
      categories={categories}
      mode="SELLER"
      initialSearch={(sp.searchTerm as string) || ""}
    />
  );
}
