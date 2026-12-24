import PaymentsManagementClient from "@/components/modules/admin/PaymentsManagementClient";
import { queryStringFormatter } from "@/lib/formatters/queryStringFormatters";
import { getAllAdminPayments } from "@/services/payment/payment.services";

type SearchParams = Promise<{ [key: string]: string | string[] | undefined }>;

export default async function AdminPaymentsPage(props: {
  searchParams: SearchParams;
}) {
  const sp = await props.searchParams;
  const query = queryStringFormatter({
    page: (sp.page as string) || "1",
    limit: (sp.limit as string) || "10",
    status: sp.status as string | undefined,
  });

  const res = await getAllAdminPayments(query);
  const payments = res?.data?.payments || [];
  const stats = res?.data?.stats || {
    totalVerifiedRevenue: 0,
    totalVerifiedCount: 0,
    totalFailedOrCancelled: 0,
  };
  const meta = res?.meta || { page: 1, limit: 10, total: 0, totalPages: 1 };

  return (
    <PaymentsManagementClient
      payments={payments}
      stats={stats}
      meta={meta}
      initialStatus={(sp.status as string) || "ALL"}
    />
  );
}
