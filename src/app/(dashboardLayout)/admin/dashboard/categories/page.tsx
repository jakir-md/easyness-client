import CategoriesManagementClient from "@/components/modules/admin/CategoriesManagementClient";
import { getCategories } from "@/services/category/category.services";

export default async function AdminCategoriesPage() {
  const res = await getCategories(true);
  return <CategoriesManagementClient categories={res?.data || []} />;
}
