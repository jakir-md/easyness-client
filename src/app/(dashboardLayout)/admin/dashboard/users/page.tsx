import UsersManagementClient from "@/components/modules/admin/UsersManagementClient";
import { queryStringFormatter } from "@/lib/formatters/queryStringFormatters";
import { getAllManagedUsers } from "@/services/admin/userManagement";

type SearchParams = Promise<{ [key: string]: string | string[] | undefined }>;

export default async function AdminUsersPage(props: {
  searchParams: SearchParams;
}) {
  const sp = await props.searchParams;
  const query = queryStringFormatter({
    page: (sp.page as string) || "1",
    limit: (sp.limit as string) || "10",
    searchTerm: sp.searchTerm as string | undefined,
    role: sp.role as string | undefined,
    status: sp.status as string | undefined,
    sortBy: sp.sortBy as string | undefined,
    sortOrder: sp.sortOrder as string | undefined,
  });

  const res = await getAllManagedUsers(query);
  const users = res?.data?.users || [];
  const stats = res?.data?.stats || {
    totalUsers: 0,
    totalSellers: 0,
    totalCustomers: 0,
    totalBlocked: 0,
  };
  const meta = res?.meta || { page: 1, limit: 10, total: 0, totalPages: 1 };

  return (
    <UsersManagementClient
      users={users}
      stats={stats}
      meta={meta}
      initialFilters={{
        searchTerm: (sp.searchTerm as string) || "",
        role: (sp.role as string) || "ALL",
        status: (sp.status as string) || "ALL",
      }}
    />
  );
}
