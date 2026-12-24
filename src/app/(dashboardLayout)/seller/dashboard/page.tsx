import ManagementPageHeader from "@/components/shared/ManagementPageHeader";
import RevenueChart from "@/components/shared/RevenueChart";
import StatCard from "@/components/shared/StatCard";
import StatusBadge from "@/components/shared/StatusBadge";
import { Button } from "@/components/ui/button";
import { formatCurrency, formatDate } from "@/lib/utils";
import { getSellerStats } from "@/services/statistics/statistics.services";
import { Order } from "@/types";
import {
  AlertTriangle,
  ArrowRight,
  Banknote,
  Package,
  Truck,
} from "lucide-react";
import Link from "next/link";

export default async function SellerDashboardPage() {
  const res = await getSellerStats();
  const stats = res?.data || {
    overview: {
      totalRevenue: 0,
      totalOrders: 0,
      totalProducts: 0,
      lowStockProducts: 0,
      totalUnitsSold: 0,
      pendingFulfillment: 0,
    },
    chartData: [],
    recentOrders: [],
  };

  return (
    <div className="space-y-6">
      <ManagementPageHeader
        eyebrow="Seller Atelier"
        title="Atelier Performance"
        description="Monitor verified sales revenue, track inventory health, and fulfill customer orders."
      >
        <Link href="/seller/dashboard/products">
          <Button>Manage Products</Button>
        </Link>
      </ManagementPageHeader>

      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <StatCard
          label="Verified Revenue"
          value={formatCurrency(stats.overview.totalRevenue)}
          sublabel={`${stats.overview.totalUnitsSold} units sold`}
          icon={Banknote}
          tone="primary"
        />
        <StatCard
          label="Awaiting Fulfillment"
          value={stats.overview.pendingFulfillment}
          sublabel={`${stats.overview.totalOrders} paid orders total`}
          icon={Truck}
          tone="accent"
        />
        <StatCard
          label="Listed Products"
          value={stats.overview.totalProducts}
          icon={Package}
          tone="success"
        />
        <StatCard
          label="Low Stock Alerts"
          value={stats.overview.lowStockProducts}
          sublabel="5 or fewer units left"
          icon={AlertTriangle}
          tone="warning"
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <RevenueChart
            title="Atelier Revenue (7 Days)"
            subtitle="Daily verified sales across your catalog"
            data={stats.chartData}
          />
        </div>

        <div className="surface-card rounded-2xl p-4 sm:p-6 lg:col-span-5">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="font-editorial text-lg font-semibold text-foreground">
              Incoming Orders
            </h3>
            <Link
              href="/seller/dashboard/orders"
              className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
            >
              View all <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {stats.recentOrders.length === 0 ? (
            <p className="py-10 text-center text-sm text-muted-foreground">
              No incoming orders yet.
            </p>
          ) : (
            <div className="divide-y divide-border">
              {stats.recentOrders.map((order: Order) => (
                <Link
                  key={order.id}
                  href={`/seller/dashboard/orders/${order.id}`}
                  className="-mx-2 flex items-center justify-between gap-3 rounded-lg px-2 py-3.5 transition-colors hover:bg-secondary/40"
                >
                  <div>
                    <p className="font-mono text-xs font-semibold text-foreground">
                      {order.orderNumber}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {order.customer?.name || order.shippingName} &middot;{" "}
                      {formatDate(order.createdAt)}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold text-primary">
                      {formatCurrency(order.totalAmount)}
                    </p>
                    <StatusBadge status={order.status} className="mt-1" />
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
