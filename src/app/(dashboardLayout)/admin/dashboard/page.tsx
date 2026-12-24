import ManagementPageHeader from "@/components/shared/ManagementPageHeader";
import RevenueChart from "@/components/shared/RevenueChart";
import StatCard from "@/components/shared/StatCard";
import StatusBadge from "@/components/shared/StatusBadge";
import { Button } from "@/components/ui/button";
import { formatCurrency, formatDate } from "@/lib/utils";
import { getAdminStats } from "@/services/statistics/statistics.services";
import { Order } from "@/types";
import {
  ArrowRight,
  Banknote,
  Package,
  ShoppingBag,
  Users,
} from "lucide-react";
import Link from "next/link";

export default async function AdminDashboardPage() {
  const res = await getAdminStats();
  const stats = res?.data || {
    overview: {
      totalRevenue: 0,
      totalUsers: 0,
      totalSellers: 0,
      totalCustomers: 0,
      totalProducts: 0,
      totalCategories: 0,
      totalOrders: 0,
    },
    statusBreakdown: [],
    chartData: [],
    recentOrders: [],
  };

  return (
    <div className="space-y-6">
      <ManagementPageHeader
        eyebrow="Admin Studio"
        title="Platform Overview"
        description="Real-time revenue, user directory, order volume, and payment monitoring."
      >
        <Link href="/admin/dashboard/users">
          <Button variant="outline">Manage Users</Button>
        </Link>
        <Link href="/admin/dashboard/payments">
          <Button>View Payments</Button>
        </Link>
      </ManagementPageHeader>

      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <StatCard
          label="Verified Gross Revenue"
          value={formatCurrency(stats.overview.totalRevenue)}
          sublabel={`${stats.overview.totalOrders} total orders`}
          icon={Banknote}
          tone="primary"
        />
        <StatCard
          label="Total Users"
          value={stats.overview.totalUsers}
          sublabel={`${stats.overview.totalSellers} sellers · ${stats.overview.totalCustomers} customers`}
          icon={Users}
          tone="accent"
        />
        <StatCard
          label="Active Catalog"
          value={stats.overview.totalProducts}
          sublabel={`Across ${stats.overview.totalCategories} categories`}
          icon={Package}
          tone="success"
        />
        <StatCard
          label="Total Orders"
          value={stats.overview.totalOrders}
          icon={ShoppingBag}
          tone="warning"
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <RevenueChart
            title="Platform Verified Revenue (7 Days)"
            subtitle="Completed online transactions across all shops"
            data={stats.chartData}
          />
        </div>

        <div className="surface-card rounded-2xl p-4 sm:p-6 lg:col-span-4">
          <h3 className="font-editorial text-lg font-semibold text-foreground">
            Order Status Distribution
          </h3>
          <p className="text-xs text-muted-foreground">
            Live snapshot across all orders
          </p>

          <div className="mt-5 space-y-3">
            {stats.statusBreakdown.length === 0 ? (
              <p className="py-6 text-center text-sm text-muted-foreground">
                No order metrics yet.
              </p>
            ) : (
              stats.statusBreakdown.map(
                (row: { status: string; count: number }) => (
                  <div
                    key={row.status}
                    className="flex items-center justify-between rounded-xl bg-secondary/50 px-3.5 py-2.5"
                  >
                    <StatusBadge status={row.status} />
                    <span className="font-mono text-sm font-bold text-foreground">
                      {row.count}
                    </span>
                  </div>
                ),
              )
            )}
          </div>
        </div>
      </div>

      {/* Recent Orders */}
      <div className="surface-card rounded-2xl p-4 sm:p-6">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="font-editorial text-lg font-semibold text-foreground">
            Recent Platform Orders
          </h3>
          <Link
            href="/admin/dashboard/orders"
            className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
          >
            All orders <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {stats.recentOrders.length === 0 ? (
          <p className="py-8 text-center text-sm text-muted-foreground">
            No orders recorded yet.
          </p>
        ) : (
          <>
            {/* Phone: Cards */}
            <div className="space-y-3 md:hidden">
              {stats.recentOrders.map((order: Order) => (
                <Link
                  key={order.id}
                  href={`/admin/dashboard/orders/${order.id}`}
                  className="flex flex-col gap-3 rounded-xl border border-border bg-background/60 p-4 transition-colors hover:border-primary/40 hover:bg-secondary/40"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-mono text-xs font-semibold text-primary">
                        {order.orderNumber}
                      </p>
                      <p className="mt-0.5 truncate text-sm font-medium text-foreground">
                        {order.customer?.name || order.shippingName}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {formatDate(order.createdAt)}
                      </p>
                    </div>
                    <p className="shrink-0 text-sm font-bold text-primary">
                      {formatCurrency(order.totalAmount)}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 border-t border-border/60 pt-2.5">
                    <StatusBadge status={order.paymentStatus} />
                    <StatusBadge status={order.status} />
                  </div>
                </Link>
              ))}
            </div>

            {/* Tablet & Desktop: Table */}
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-border text-xs uppercase tracking-wider text-muted-foreground">
                  <tr>
                    <th className="pb-3 pr-3 whitespace-nowrap">Order</th>
                    <th className="pb-3 pr-3 whitespace-nowrap">Customer</th>
                    <th className="pb-3 pr-3 whitespace-nowrap">Amount</th>
                    <th className="pb-3 pr-3 whitespace-nowrap">Payment</th>
                    <th className="pb-3 pr-3 whitespace-nowrap">Status</th>
                    <th className="pb-3 text-right whitespace-nowrap">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {stats.recentOrders.map((order: Order) => (
                    <tr key={order.id} className="hover:bg-secondary/30">
                      <td className="py-3 pr-3 whitespace-nowrap font-mono text-xs font-semibold">
                        <Link
                          href={`/admin/dashboard/orders/${order.id}`}
                          className="text-primary hover:underline"
                        >
                          {order.orderNumber}
                        </Link>
                      </td>
                      <td className="py-3 pr-3 whitespace-nowrap text-foreground">
                        {order.customer?.name || order.shippingName}
                      </td>
                      <td className="py-3 pr-3 whitespace-nowrap font-semibold text-primary">
                        {formatCurrency(order.totalAmount)}
                      </td>
                      <td className="py-3 pr-3 whitespace-nowrap">
                        <StatusBadge status={order.paymentStatus} />
                      </td>
                      <td className="py-3 pr-3 whitespace-nowrap">
                        <StatusBadge status={order.status} />
                      </td>
                      <td className="py-3 whitespace-nowrap text-right text-xs text-muted-foreground">
                        {formatDate(order.createdAt)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
