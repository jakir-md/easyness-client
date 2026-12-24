import BannersManagementClient from "@/components/modules/admin/BannersManagementClient";
import { getBanners } from "@/services/banner/banner.services";

export default async function AdminBannersPage() {
  const res = await getBanners(true);
  return <BannersManagementClient banners={res?.data || []} />;
}
