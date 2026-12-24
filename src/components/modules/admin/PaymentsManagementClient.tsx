"use client";

import BottomSheet from "@/components/shared/elements/BottomSheet";
import ManagementPageHeader from "@/components/shared/ManagementPageHeader";
import { Column, ManagementTable } from "@/components/shared/ManagementTable";
import StatCard from "@/components/shared/StatCard";
import StatusBadge from "@/components/shared/StatusBadge";
import TablePagination from "@/components/shared/TablePagination";
import { Button } from "@/components/ui/button";
import { formatCurrency, formatDateTime } from "@/lib/utils";
import { PaginationMeta, PaymentRecord } from "@/types";
import {
  AlertTriangle,
  Banknote,
  CheckCircle2,
  Eye,
  SlidersHorizontal,
} from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";

const PAYMENT_STATUS_OPTIONS = [
  { value: "ALL", label: "All Statuses" },
  { value: "PAID", label: "Verified Paid" },
  { value: "INITIATED", label: "Initiated" },
  { value: "FAILED", label: "Failed" },
  { value: "CANCELLED", label: "Cancelled" },
];

interface PaymentsManagementClientProps {
  payments: PaymentRecord[];
  stats: {
    totalVerifiedRevenue: number;
    totalVerifiedCount: number;
    totalFailedOrCancelled: number;
  };
  meta: PaginationMeta;
  initialStatus: string;
}

export default function PaymentsManagementClient({
  payments,
  stats,
  meta,
  initialStatus,
}: PaymentsManagementClientProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [filterOpen, setFilterOpen] = useState(false);

  const handleFilter = (status: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (status === "ALL") params.delete("status");
    else params.set("status", status);
    params.set("page", "1");
    router.push(`?${params.toString()}`);
  };

  const columns: Column<PaymentRecord>[] = [
    {
      header: "Transaction ID",
      accessor: (row) => (
        <div>
          <p className="font-mono text-xs font-semibold text-foreground">
            {row.transactionId}
          </p>
          {row.gatewayValId && (
            <p className="font-mono text-[11px] text-muted-foreground">
              VAL: {row.gatewayValId}
            </p>
          )}
        </div>
      ),
    },
    {
      header: "Order & Customer",
      accessor: (row) => (
        <div>
          <p className="font-mono text-xs font-semibold text-primary">
            {row.order?.orderNumber || "—"}
          </p>
          <p className="text-xs text-muted-foreground">
            {row.order?.customer?.name || row.order?.shippingName}
          </p>
        </div>
      ),
    },
    {
      header: "Amount",
      accessor: (row) => (
        <span className="font-semibold text-primary">
          {formatCurrency(row.amount)}
        </span>
      ),
    },
    {
      header: "Channel",
      accessor: (row) => (
        <span className="text-xs text-ink-secondary">
          {row.gatewayCardType || "Online Payment"}
        </span>
      ),
    },
    {
      header: "Status",
      accessor: (row) => <StatusBadge status={row.status} />,
    },
    {
      header: "Timestamp",
      accessor: (row) => (
        <span className="text-xs text-muted-foreground">
          {formatDateTime(row.verifiedAt || row.createdAt)}
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <ManagementPageHeader
        eyebrow="Financial Ledger"
        title="All Payments"
        description="Review every initiated, completed, failed, and cancelled order payment."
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
            {PAYMENT_STATUS_OPTIONS.find((o) => o.value === initialStatus)
              ?.label || "All Statuses"}
          </span>
        </Button>

        <select
          value={initialStatus}
          onChange={(e) => handleFilter(e.target.value)}
          className="hidden h-10 rounded-lg border border-input bg-card px-3.5 text-sm sm:block"
        >
          {PAYMENT_STATUS_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </ManagementPageHeader>

      <BottomSheet
        open={filterOpen}
        onClose={() => setFilterOpen(false)}
        title="Filter Payments"
        description="Filter transactions by payment status"
      >
        <div className="grid grid-cols-2 gap-2.5 pb-2">
          {PAYMENT_STATUS_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => {
                handleFilter(opt.value);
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

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard
          label="Verified Revenue"
          value={formatCurrency(stats.totalVerifiedRevenue)}
          icon={Banknote}
          tone="primary"
        />
        <StatCard
          label="Verified Transactions"
          value={stats.totalVerifiedCount}
          icon={CheckCircle2}
          tone="success"
        />
        <StatCard
          label="Failed / Cancelled"
          value={stats.totalFailedOrCancelled}
          icon={AlertTriangle}
          tone="warning"
        />
      </div>

      <ManagementTable
        data={payments}
        columns={columns}
        getRowKey={(r) => r.id}
        emptyMessage="No payments found for this filter."
        customAction={(row) =>
          row.order?.id ? (
            <Link href={`/admin/dashboard/orders/${row.order.id}`}>
              <Button size="sm" variant="outline">
                <Eye className="h-3.5 w-3.5" />
                Order
              </Button>
            </Link>
          ) : null
        }
      />

      <TablePagination
        currentPage={meta.page}
        totalPages={meta.totalPages}
        totalItems={meta.total}
      />
    </div>
  );
}
