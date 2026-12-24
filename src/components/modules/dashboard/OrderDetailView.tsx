"use client";

import OrderTrackingTimeline from "@/components/shared/OrderTrackingTimeline";
import PrintableInvoiceModal from "@/components/shared/PrintableInvoiceModal";
import StatusBadge from "@/components/shared/StatusBadge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatCurrency, formatDateTime } from "@/lib/utils";
import {
  retryOrderPayment,
  updateOrderStatus,
} from "@/services/order/order.services";
import { Order } from "@/types";
import {
  ArrowLeft,
  CreditCard,
  FileText,
  MapPin,
  Package,
  RefreshCw,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

interface OrderDetailViewProps {
  order: Order;
  backHref: string;
  viewerRole: "CUSTOMER" | "SELLER" | "ADMIN";
}

export default function OrderDetailView({
  order,
  backHref,
  viewerRole,
}: OrderDetailViewProps) {
  const router = useRouter();
  const [invoiceOpen, setInvoiceOpen] = useState(false);
  const [trackingNote, setTrackingNote] = useState(order.trackingNote || "");
  const [updating, setUpdating] = useState(false);
  const [retrying, setRetrying] = useState(false);

  const canFulfill = viewerRole === "SELLER" || viewerRole === "ADMIN";
  const isCod = order.paymentMethod === "COD";

  const handleStatusChange = async (
    nextStatus: "CONFIRMED" | "SHIPPED" | "DELIVERED" | "CANCELLED",
  ) => {
    setUpdating(true);
    try {
      const res = await updateOrderStatus(
        order.id,
        nextStatus,
        trackingNote.trim() || undefined,
      );
      if (!res.success) {
        toast.error(res.message || "Could not update order status");
        return;
      }
      toast.success(`Order marked as ${nextStatus}`);
      router.refresh();
    } finally {
      setUpdating(false);
    }
  };

  const handleRetryPayment = async () => {
    setRetrying(true);
    try {
      const res = await retryOrderPayment(order.id);
      if (!res.success || !res.data?.gatewayUrl) {
        toast.error(res.message || "Could not restart payment session");
        return;
      }
      window.location.href = res.data.gatewayUrl;
    } finally {
      setRetrying(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link
            href={backHref}
            className="mb-2 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-ink-secondary hover:text-primary"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Orders
          </Link>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="font-editorial text-2xl font-semibold text-foreground sm:text-3xl">
              Order {order.orderNumber}
            </h1>
            <StatusBadge status={order.status} />
            <StatusBadge status={order.paymentStatus} />
          </div>
          <p className="mt-1 break-all text-xs text-muted-foreground">
            Placed {formatDateTime(order.createdAt)} &middot; TXN{" "}
            <span className="font-mono text-foreground">
              {order.transactionId}
            </span>
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <Button variant="outline" onClick={() => setInvoiceOpen(true)}>
            <FileText className="h-4 w-4" />
            Invoice / Receipt
          </Button>

          {viewerRole === "CUSTOMER" &&
            order.status === "PENDING" &&
            order.paymentStatus !== "PAID" && (
              <>
                {!isCod && (
                  <Button onClick={handleRetryPayment} disabled={retrying}>
                    <RefreshCw className="h-4 w-4" />
                    {retrying ? "Starting..." : "Complete Payment"}
                  </Button>
                )}
                <Button
                  variant="destructive"
                  onClick={() => handleStatusChange("CANCELLED")}
                  disabled={updating}
                >
                  Cancel Order
                </Button>
              </>
            )}
        </div>
      </div>

      {/* Live Tracking Stepper */}
      <div className="surface-card rounded-2xl p-4 sm:p-6">
        <h2 className="font-editorial mb-4 text-lg font-semibold text-foreground">
          Order Tracking Progress
        </h2>
        <OrderTrackingTimeline
          currentStatus={order.status}
          paymentMethod={order.paymentMethod}
          history={order.statusHistory}
        />
      </div>

      {/* Seller / Admin Fulfillment Controls */}
      {canFulfill &&
        order.status !== "DELIVERED" &&
        order.status !== "CANCELLED" && (
          <div className="surface-card space-y-4 rounded-2xl border-primary/20 bg-primary-soft/30 p-4 sm:p-6">
            <div>
              <h2 className="font-editorial text-lg font-semibold text-foreground">
                Fulfillment Action ({viewerRole})
              </h2>
              <p className="text-xs text-ink-secondary">
                {isCod
                  ? "Confirm, ship, and deliver this Cash on Delivery order with optional courier notes."
                  : "Advance paid orders through confirmation, shipping, and delivery with optional courier notes."}
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-12">
              <div className="sm:col-span-7">
                <Input
                  value={trackingNote}
                  onChange={(e) => setTrackingNote(e.target.value)}
                  placeholder="Optional courier / tracking note (e.g. Dispatched via Steadfast #88412)"
                />
              </div>
              <div className="flex flex-wrap gap-2 sm:col-span-5 sm:justify-end">
                {(order.status === "PAID" ||
                  (isCod && order.status === "PENDING")) && (
                  <Button
                    onClick={() => handleStatusChange("CONFIRMED")}
                    disabled={updating}
                  >
                    Confirm Order
                  </Button>
                )}
                {order.status === "CONFIRMED" && (
                  <Button
                    onClick={() => handleStatusChange("SHIPPED")}
                    disabled={updating}
                  >
                    Mark as Shipped
                  </Button>
                )}
                {order.status === "SHIPPED" && (
                  <Button
                    onClick={() => handleStatusChange("DELIVERED")}
                    disabled={updating}
                  >
                    Mark Delivered
                  </Button>
                )}
                {(order.status === "PENDING" ||
                  order.status === "PAID" ||
                  order.status === "CONFIRMED") && (
                  <Button
                    variant="destructive"
                    onClick={() => handleStatusChange("CANCELLED")}
                    disabled={updating}
                  >
                    Cancel &amp; Restock
                  </Button>
                )}
              </div>
            </div>
          </div>
        )}

      {/* Items + Shipping + Payment Breakdown */}
      <div className="grid gap-5 sm:gap-6 lg:grid-cols-12">
        <div className="surface-card rounded-2xl p-4 sm:p-6 lg:col-span-8">
          <h2 className="font-editorial mb-4 flex items-center gap-2 text-lg font-semibold text-foreground">
            <Package className="h-5 w-5 text-primary" />
            Ordered Items ({order.items.length})
          </h2>
          <div className="divide-y divide-border">
            {order.items.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between gap-4 py-4 first:pt-0 last:pb-0"
              >
                <div className="flex min-w-0 items-center gap-3.5">
                  <img
                    src={
                      item.productImage ||
                      "https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?auto=format&fit=crop&w=200&q=80"
                    }
                    alt={item.productTitle}
                    className="h-14 w-14 shrink-0 rounded-xl bg-secondary object-cover"
                  />
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-foreground">
                      {item.productTitle}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {formatCurrency(item.unitPrice)} &times; {item.quantity}
                    </p>
                  </div>
                </div>
                <p className="font-semibold text-primary">
                  {formatCurrency(item.lineTotal)}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-5 space-y-2 border-t border-border pt-4 text-sm">
            <div className="flex justify-between text-ink-secondary">
              <span>Subtotal</span>
              <span>{formatCurrency(order.subtotal)}</span>
            </div>
            <div className="flex justify-between text-ink-secondary">
              <span>Shipping</span>
              <span>
                {order.shippingFee === 0
                  ? "Complimentary"
                  : formatCurrency(order.shippingFee)}
              </span>
            </div>
            <div className="flex justify-between border-t border-border pt-2.5 text-base font-bold text-foreground">
              <span>Total</span>
              <span className="text-primary">
                {formatCurrency(order.totalAmount)}
              </span>
            </div>
          </div>
        </div>

        <div className="space-y-6 lg:col-span-4">
          <div className="surface-card rounded-2xl p-6 text-sm">
            <h3 className="font-editorial mb-3 flex items-center gap-2 text-base font-semibold text-foreground">
              <MapPin className="h-4 w-4 text-primary" />
              Shipping Address
            </h3>
            <p className="font-semibold text-foreground">
              {order.shippingName}
            </p>
            <p className="mt-1 text-ink-secondary">{order.shippingStreet}</p>
            <p className="text-ink-secondary">
              {order.shippingCity}, {order.shippingPostalCode}
            </p>
            <p className="mt-1.5 text-xs text-muted-foreground">
              Phone: {order.shippingPhone}
            </p>
            {order.shippingNote && (
              <p className="mt-3 rounded-lg bg-secondary/70 p-2.5 text-xs text-ink-secondary">
                Note: {order.shippingNote}
              </p>
            )}
          </div>

          <div className="surface-card rounded-2xl p-6 text-sm">
            <h3 className="font-editorial mb-3 flex items-center gap-2 text-base font-semibold text-foreground">
              <CreditCard className="h-4 w-4 text-primary" />
              Payment Verification
            </h3>
            <div className="space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Method</span>
                <span className="font-semibold text-foreground">
                  {isCod ? "Cash on Delivery" : "Online Payment"}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Status</span>
                <StatusBadge
                  status={
                    isCod && order.paymentStatus === "INITIATED"
                      ? "PENDING"
                      : order.paymentStatus
                  }
                />
              </div>
              {order.payment?.gatewayCardType && (
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Channel</span>
                  <span className="font-medium text-foreground">
                    {order.payment.gatewayCardType}
                  </span>
                </div>
              )}
              {order.payment?.gatewayValId && (
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Validation ID</span>
                  <span className="font-mono text-foreground">
                    {order.payment.gatewayValId}
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <PrintableInvoiceModal
        order={order}
        open={invoiceOpen}
        onClose={() => setInvoiceOpen(false)}
      />
    </div>
  );
}
