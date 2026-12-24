import { formatDateTime } from "@/lib/utils";
import { OrderStatus, OrderStatusHistoryItem } from "@/types";
import {
  CheckCircle2,
  CreditCard,
  PackageCheck,
  ShoppingBag,
  Truck,
  XCircle,
} from "lucide-react";

const ONLINE_FLOW_STEPS: Array<{
  status: OrderStatus;
  label: string;
  icon: typeof ShoppingBag;
}> = [
  { status: "PENDING", label: "Order Placed", icon: ShoppingBag },
  { status: "PAID", label: "Payment Verified", icon: CreditCard },
  { status: "CONFIRMED", label: "Shop Confirmed", icon: PackageCheck },
  { status: "SHIPPED", label: "Shipped", icon: Truck },
  { status: "DELIVERED", label: "Delivered", icon: CheckCircle2 },
];

const COD_FLOW_STEPS: Array<{
  status: OrderStatus;
  label: string;
  icon: typeof ShoppingBag;
}> = [
  { status: "PENDING", label: "Order Placed", icon: ShoppingBag },
  { status: "CONFIRMED", label: "Shop Confirmed", icon: PackageCheck },
  { status: "SHIPPED", label: "Shipped", icon: Truck },
  { status: "DELIVERED", label: "Delivered & Paid", icon: CheckCircle2 },
];

const ONLINE_ORDER_RANK: Record<OrderStatus, number> = {
  PENDING: 0,
  PAID: 1,
  CONFIRMED: 2,
  SHIPPED: 3,
  DELIVERED: 4,
  CANCELLED: -1,
};

const COD_ORDER_RANK: Record<OrderStatus, number> = {
  PENDING: 0,
  PAID: 0,
  CONFIRMED: 1,
  SHIPPED: 2,
  DELIVERED: 3,
  CANCELLED: -1,
};

interface OrderTrackingTimelineProps {
  currentStatus: OrderStatus;
  paymentMethod?: string;
  history?: OrderStatusHistoryItem[];
}

export default function OrderTrackingTimeline({
  currentStatus,
  paymentMethod,
  history = [],
}: OrderTrackingTimelineProps) {
  const isCod = paymentMethod === "COD";
  const steps = isCod ? COD_FLOW_STEPS : ONLINE_FLOW_STEPS;
  const isCancelled = currentStatus === "CANCELLED";
  const currentRank = isCod
    ? COD_ORDER_RANK[currentStatus]
    : ONLINE_ORDER_RANK[currentStatus];

  return (
    <div className="space-y-6">
      {isCancelled ? (
        <div className="flex items-center gap-3 rounded-xl border border-destructive/20 bg-destructive-soft p-4 text-destructive">
          <XCircle className="h-5 w-5 shrink-0" />
          <div>
            <p className="text-sm font-semibold">Order Cancelled</p>
            <p className="text-xs opacity-90">
              Reserved stock has been restored to the seller&apos;s inventory.
            </p>
          </div>
        </div>
      ) : (
        <div
          className={`grid grid-cols-2 gap-3 ${
            isCod ? "sm:grid-cols-4" : "sm:grid-cols-5"
          }`}
        >
          {steps.map((step, idx) => {
            const Icon = step.icon;
            const isCompleted = idx <= currentRank;
            const isCurrent = idx === currentRank;

            return (
              <div
                key={step.status}
                className={`relative flex flex-col items-center rounded-xl border p-3.5 text-center transition-all ${
                  isCurrent
                    ? "border-primary bg-primary-soft/80 shadow-sm"
                    : isCompleted
                      ? "border-primary/30 bg-card"
                      : "border-border bg-secondary/40 opacity-65"
                }`}
              >
                <div
                  className={`mb-2 flex h-9 w-9 items-center justify-center rounded-full ${
                    isCompleted
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted text-muted-foreground"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                </div>
                <p
                  className={`text-xs font-semibold ${
                    isCompleted ? "text-foreground" : "text-muted-foreground"
                  }`}
                >
                  {step.label}
                </p>
              </div>
            );
          })}
        </div>
      )}

      {history.length > 0 && (
        <div className="space-y-3 border-t border-border pt-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Tracking Activity Log
          </p>
          <ol className="relative ml-2.5 space-y-4 border-l border-border pl-5">
            {history.map((entry) => (
              <li key={entry.id} className="relative">
                <span className="absolute -left-[25px] top-1.5 h-2.5 w-2.5 rounded-full border-2 border-card bg-accent" />
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-sm font-semibold text-foreground">
                    {entry.status}
                    <span className="ml-2 text-xs font-normal text-muted-foreground">
                      by {entry.changedByRole}
                    </span>
                  </p>
                  <span className="text-xs text-muted-foreground">
                    {formatDateTime(entry.createdAt)}
                  </span>
                </div>
                {entry.note && (
                  <p className="mt-0.5 text-xs text-ink-secondary">
                    {entry.note}
                  </p>
                )}
              </li>
            ))}
          </ol>
        </div>
      )}
    </div>
  );
}
