import OrdersListClient from "@/components/modules/seller/OrdersListClient";
import { queryStringFormatter } from "@/lib/formatters/queryStringFormatters";
import { getSellerOrders } from "@/services/order/order.services";

type SearchParams = Promise<{ [key: string]: string | string[] | undefined }>;

export default async function SellerOrdersPage(props: {
  searchParams: SearchParams;
}) {
  const sp = await props.searchParams;
  const query = queryStringFormatter({
    page: (sp.page as string) || "1",
    limit: (sp.limit as string) || "10",
    status: sp.status as string | undefined,
  });

  const res = await getSellerOrders(query);
  return (
    <OrdersListClient
      orders={res?.data || []}
      meta={res?.meta || { page: 1, limit: 10, total: 0, totalPages: 1 }}
      initialStatus={(sp.status as string) || "ALL"}
      basePath="/seller/dashboard/orders"
      eyebrow="Seller Fulfillment"
      title="Incoming Customer Orders"
      description="Confirm verified orders, add courier notes, and mark shipments as delivered."
    />
  );
}
