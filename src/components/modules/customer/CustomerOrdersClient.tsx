"use client";

import BottomSheet from "@/components/shared/elements/BottomSheet";
import ManagementPageHeader from "@/components/shared/ManagementPageHeader";
import { Column, ManagementTable } from "@/components/shared/ManagementTable";
import StatusBadge from "@/components/shared/StatusBadge";
import TablePagination from "@/components/shared/TablePagination";
import { Button } from "@/components/ui/button";
import { formatCurrency, formatDate } from "@/lib/utils";
import { Order, PaginationMeta } from "@/types";
import { Eye, SlidersHorizontal } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";

const ORDER_STATUS_OPTIONS = [
  { value: "ALL", label: "All Statuses" },
  { value: "PENDING", label: "Pending" },
  { value: "PAID", label: "Paid" },
  { value: "CONFIRMED", label: "Confirmed" },
  { value: "SHIPPED", label: "Shipped" },
  { value: "DELIVERED", label: "Delivered" },
  { value: "CANCELLED", label: "Cancelled" },
];

interface CustomerOrdersClientProps {
  orders: Order[];
  meta: PaginationMeta;
  initialStatus: string;
}

export default function CustomerOrdersClient({
  orders,
  meta,
  initialStatus,
}: CustomerOrdersClientProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [filterOpen, setFilterOpen] = useState(false);

  const handleFilterStatus = (status: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (status === "ALL") params.delete("status");
    else params.set("status", status);
    params.set("page", "1");
    router.push(`?${params.toString()}`);
  };

  const columns: Column<Order>[] = [
    {
      header: "Order #",
      accessor: (row) => (
        <div>
          <p className="font-mono text-xs font-semibold text-foreground">
            {row.orderNumber}
          </p>
          <p className="text-xs text-muted-foreground">
            {formatDate(row.createdAt)}
          </p>
        </div>
      ),
    },
    {
      header: "Items",
      accessor: (row) => `${row.items.length} item(s)`,
    },
    {
      header: "Total",
      accessor: (row) => (
        <span className="font-semibold text-primary">
          {formatCurrency(row.totalAmount)}
        </span>
      ),
    },
    {
      header: "Payment",
      accessor: (row) => <StatusBadge status={row.paymentStatus} />,
    },
    {
      header: "Order Status",
      accessor: (row) => <StatusBadge status={row.status} />,
    },
  ];

  return (
    <div>
      <ManagementPageHeader
        eyebrow="Order History"
        title="My Orders & Tracking"
        description="Click any order to inspect its live fulfillment timeline or print your official receipt."
      >
        <Button
          type="button"
          variant="outline"
          onClick={() => setFilterOpen(true)}
          className="w-full justify-between sm:hidden"
        >
          <span className="inline-flex items-center gap-2">
            <SlidersHorizontal className="h-4 w-4 text-primary" />
            Filter:{" "}
            {ORDER_STATUS_OPTIONS.find((o) => o.value === initialStatus)
              ?.label || "All Statuses"}
          </span>
        </Button>

        <select
          value={initialStatus}
          onChange={(e) => handleFilterStatus(e.target.value)}
          className="hidden h-10 rounded-lg border border-input bg-card px-3.5 text-sm text-foreground sm:block"
        >
          {ORDER_STATUS_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </ManagementPageHeader>

      <BottomSheet
        open={filterOpen}
        onClose={() => setFilterOpen(false)}
        title="Filter Orders"
        description="Select a status to filter your order history"
      >
        <div className="grid grid-cols-2 gap-2.5 pb-2">
          {ORDER_STATUS_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => {
                handleFilterStatus(opt.value);
                setFilterOpen(false);
              }}
              className={`rounded-xl border px-3.5 py-2.5 text-xs font-semibold transition cursor-pointer ${
                initialStatus === opt.value
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-card text-foreground hover:bg-secondary"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </BottomSheet>

      <ManagementTable
        data={orders}
        columns={columns}
        getRowKey={(r) => r.id}
        emptyMessage="You have not placed any orders yet."
        customAction={(row) => (
          <Link href={`/dashboard/orders/${row.id}`}>
            <Button size="sm" variant="outline">
              <Eye className="h-3.5 w-3.5" />
              Track
            </Button>
          </Link>
        )}
      />

      <TablePagination
        currentPage={meta.page}
        totalPages={meta.totalPages}
        totalItems={meta.total}
      />
    </div>
  );
}
