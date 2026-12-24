import ProductsManagementClient from "@/components/modules/seller/ProductsManagementClient";
import { queryStringFormatter } from "@/lib/formatters/queryStringFormatters";
import { getCategories } from "@/services/category/category.services";
import { getAdminProducts } from "@/services/product/product.services";

type SearchParams = Promise<{ [key: string]: string | string[] | undefined }>;

export default async function AdminProductsPage(props: {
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

  const [prodRes, catRes] = await Promise.all([
    getAdminProducts(query),
    getCategories(true),
  ]);

  return (
    <ProductsManagementClient
      products={prodRes?.data || []}
      meta={prodRes?.meta || { page: 1, limit: 10, total: 0, totalPages: 1 }}
      categories={catRes?.data || []}
      mode="ADMIN"
      initialSearch={(sp.searchTerm as string) || ""}
    />
  );
}
