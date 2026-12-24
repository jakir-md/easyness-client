import CustomerOrdersClient from "@/components/modules/customer/CustomerOrdersClient";
import { queryStringFormatter } from "@/lib/formatters/queryStringFormatters";
import { getMyOrders } from "@/services/order/order.services";

type SearchParams = Promise<{ [key: string]: string | string[] | undefined }>;

export default async function CustomerOrdersPage(props: {
  searchParams: SearchParams;
}) {
  const sp = await props.searchParams;
  const query = queryStringFormatter({
    page: (sp.page as string) || "1",
    limit: (sp.limit as string) || "10",
    status: sp.status as string | undefined,
  });

  const res = await getMyOrders(query);
  return (
    <CustomerOrdersClient
      orders={res?.data || []}
      meta={res?.meta || { page: 1, limit: 10, total: 0, totalPages: 1 }}
      initialStatus={(sp.status as string) || "ALL"}
    />
  );
}
