import ManagementPageHeader from "@/components/shared/ManagementPageHeader";
import StatCard from "@/components/shared/StatCard";
import StatusBadge from "@/components/shared/StatusBadge";
import { Button } from "@/components/ui/button";
import { formatCurrency, formatDate } from "@/lib/utils";
import { getCustomerStats } from "@/services/statistics/statistics.services";
import { Order } from "@/types";
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  CreditCard,
  ShoppingBag,
} from "lucide-react";
import Link from "next/link";

export default async function CustomerDashboardPage() {
  const res = await getCustomerStats();
  const stats = res?.data || {
    overview: {
      totalOrders: 0,
      activeOrders: 0,
      deliveredOrders: 0,
      totalSpent: 0,
      savedAddresses: 0,
    },
    recentOrders: [],
  };

  return (
    <div className="space-y-6">
      <ManagementPageHeader
        eyebrow="Customer Dashboard"
        title="Welcome Back"
        description="Track active deliveries, review past purchases, and download official receipts."
      >
        <Link href="/products">
          <Button>Explore Collections</Button>
        </Link>
      </ManagementPageHeader>

      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <StatCard
          label="Total Orders"
          value={stats.overview.totalOrders}
          icon={ShoppingBag}
          tone="primary"
        />
        <StatCard
          label="Active Deliveries"
          value={stats.overview.activeOrders}
          icon={Clock}
          tone="warning"
        />
        <StatCard
          label="Delivered"
          value={stats.overview.deliveredOrders}
          icon={CheckCircle2}
          tone="success"
        />
        <StatCard
          label="Total Spent"
          value={formatCurrency(stats.overview.totalSpent)}
          icon={CreditCard}
          tone="accent"
        />
      </div>

      <div className="surface-card rounded-2xl p-4 sm:p-6">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h3 className="font-editorial text-lg font-semibold text-foreground">
              Recent Orders
            </h3>
            <p className="text-xs text-muted-foreground">
              Click any order to view live tracking details or print your receipt
            </p>
          </div>
          <Link
            href="/dashboard/orders"
            className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
          >
            All orders <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {stats.recentOrders.length === 0 ? (
          <p className="py-10 text-center text-sm text-muted-foreground">
            No orders placed yet.
          </p>
        ) : (
          <div className="divide-y divide-border">
            {stats.recentOrders.map((order: Order) => (
              <Link
                key={order.id}
                href={`/dashboard/orders/${order.id}`}
                className="-mx-2 flex flex-wrap items-center justify-between gap-3 rounded-xl px-3 py-4 transition-colors hover:bg-secondary/50"
              >
                <div>
                  <p className="font-mono text-xs font-semibold text-foreground">
                    {order.orderNumber}
                  </p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {formatDate(order.createdAt)} &middot; {order.items.length}{" "}
                    item(s)
                  </p>
                </div>

                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-2">
                    <StatusBadge status={order.paymentStatus} />
                    <StatusBadge status={order.status} />
                  </div>
                  <p className="min-w-[84px] text-right text-sm font-bold text-primary">
                    {formatCurrency(order.totalAmount)}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
