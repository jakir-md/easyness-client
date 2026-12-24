import ShopCatalogClient from "@/components/modules/storefront/ShopCatalogClient";
import { queryStringFormatter } from "@/lib/formatters/queryStringFormatters";
import { getCategories } from "@/services/category/category.services";
import { getProducts } from "@/services/product/product.services";
import { Category, PaginationMeta, Product } from "@/types";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "All Collections",
};

type SearchParams = Promise<{ [key: string]: string | string[] | undefined }>;

export default async function ProductsCatalogPage(props: {
  searchParams: SearchParams;
}) {
  const searchParams = await props.searchParams;

  const sortBy = (searchParams.sortBy as string) || "createdAt";
  const sortOrder = (searchParams.sortOrder as string) || "desc";

  let sortKey = "newest";
  if (sortBy === "price" && sortOrder === "asc") sortKey = "price_asc";
  else if (sortBy === "price" && sortOrder === "desc") sortKey = "price_desc";
  else if (sortBy === "soldCount") sortKey = "popular";
  else if (sortBy === "avgRating") sortKey = "rating";

  const queryString = queryStringFormatter({
    page: (searchParams.page as string) || "1",
    limit: (searchParams.limit as string) || "12",
    searchTerm: searchParams.searchTerm as string | undefined,
    category: searchParams.category as string | undefined,
    shopSlug: searchParams.shopSlug as string | undefined,
    minPrice: searchParams.minPrice as string | undefined,
    maxPrice: searchParams.maxPrice as string | undefined,
    inStock: searchParams.inStock as string | undefined,
    featured: searchParams.featured as string | undefined,
    sortBy,
    sortOrder,
  });

  const [productsRes, categoriesRes] = await Promise.all([
    getProducts(queryString),
    getCategories(false),
  ]);

  const products: Product[] = productsRes?.data || [];
  const meta: PaginationMeta = productsRes?.meta || {
    page: 1,
    limit: 9,
    total: 0,
    totalPages: 1,
  };
  const categories: Category[] = categoriesRes?.data || [];

  return (
    <ShopCatalogClient
      products={products}
      meta={meta}
      categories={categories}
      initialFilters={{
        searchTerm: (searchParams.searchTerm as string) || "",
        category: (searchParams.category as string) || "",
        minPrice: (searchParams.minPrice as string) || "",
        maxPrice: (searchParams.maxPrice as string) || "",
        inStock: (searchParams.inStock as string) || "",
        sort: sortKey,
      }}
    />
  );
}
