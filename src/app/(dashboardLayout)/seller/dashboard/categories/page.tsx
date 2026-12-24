import CategoriesManagementClient from "@/components/modules/admin/CategoriesManagementClient";
import { getSellerCategories } from "@/services/category/category.services";

export default async function SellerCategoriesPage() {
  const res = await getSellerCategories();
  return (
    <CategoriesManagementClient
      categories={res?.data || []}
      eyebrow="Seller Storefront"
      title="My Shop Category Cards"
      description="Create and upload cover images for the category cards shown below your banner on /shop/<your-slug> and on the main landing page."
    />
  );
}
