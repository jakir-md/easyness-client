import OrderDetailView from "@/components/modules/dashboard/OrderDetailView";
import { getOrderById } from "@/services/order/order.services";
import { notFound } from "next/navigation";

export default async function SellerOrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const res = await getOrderById(id);

  if (!res?.success || !res?.data) notFound();

  return (
    <OrderDetailView
      order={res.data}
      backHref="/seller/dashboard/orders"
      viewerRole="SELLER"
    />
  );
}
