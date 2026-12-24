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

interface OrdersListClientProps {
  orders: Order[];
  meta: PaginationMeta;
  initialStatus: string;
  basePath: string;
  eyebrow: string;
  title: string;
  description: string;
}

export default function OrdersListClient({
  orders,
  meta,
  initialStatus,
  basePath,
  eyebrow,
  title,
  description,
}: OrdersListClientProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [filterOpen, setFilterOpen] = useState(false);

  const handleStatusFilter = (status: string) => {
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
      header: "Customer",
      accessor: (row) => (
        <div>
          <p className="font-medium text-foreground">
            {row.customer?.name || row.shippingName}
          </p>
          <p className="text-xs text-muted-foreground">
            {row.customer?.email || row.shippingPhone}
          </p>
        </div>
      ),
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
      header: "Fulfillment",
      accessor: (row) => <StatusBadge status={row.status} />,
    },
  ];

  return (
    <div>
      <ManagementPageHeader
        eyebrow={eyebrow}
        title={title}
        description={description}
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
          onChange={(e) => handleStatusFilter(e.target.value)}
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
        description="Choose an order status to filter the list"
      >
        <div className="grid grid-cols-2 gap-2.5 pb-2">
          {ORDER_STATUS_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => {
                handleStatusFilter(opt.value);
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
        emptyMessage="No orders match this filter."
        customAction={(row) => (
          <Link href={`${basePath}/${row.id}`}>
            <Button size="sm" variant="outline">
              <Eye className="h-3.5 w-3.5" />
              Manage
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
