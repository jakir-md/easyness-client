import OrdersListClient from "@/components/modules/seller/OrdersListClient";
import { queryStringFormatter } from "@/lib/formatters/queryStringFormatters";
import { getAllAdminOrders } from "@/services/order/order.services";

type SearchParams = Promise<{ [key: string]: string | string[] | undefined }>;

export default async function AdminOrdersPage(props: {
  searchParams: SearchParams;
}) {
  const sp = await props.searchParams;
  const query = queryStringFormatter({
    page: (sp.page as string) || "1",
    limit: (sp.limit as string) || "10",
    status: sp.status as string | undefined,
  });

  const res = await getAllAdminOrders(query);
  return (
    <OrdersListClient
      orders={res?.data || []}
      meta={res?.meta || { page: 1, limit: 10, total: 0, totalPages: 1 }}
      initialStatus={(sp.status as string) || "ALL"}
      basePath="/admin/dashboard/orders"
      eyebrow="Platform Orders"
      title="All Orders"
      description="Inspect order timelines, verify payments, or assist with fulfillment across all ateliers."
    />
  );
}
