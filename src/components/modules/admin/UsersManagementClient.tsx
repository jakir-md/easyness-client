"use client";

import BottomSheet from "@/components/shared/elements/BottomSheet";
import ManagementPageHeader from "@/components/shared/ManagementPageHeader";
import { Column, ManagementTable } from "@/components/shared/ManagementTable";
import StatCard from "@/components/shared/StatCard";
import StatusBadge from "@/components/shared/StatusBadge";
import TablePagination from "@/components/shared/TablePagination";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatDate } from "@/lib/utils";
import {
  updateUserRole,
  updateUserStatus,
} from "@/services/admin/userManagement";
import { PaginationMeta } from "@/types";
import {
  Ban,
  CheckCircle2,
  Search,
  SlidersHorizontal,
  Store,
  UserCheck,
  Users,
} from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";

interface ManagedUser {
  id: string;
  name: string;
  email: string;
  phone?: string | null;
  role: "CUSTOMER" | "SELLER" | "ADMIN";
  status: "ACTIVE" | "BLOCKED";
  shopName?: string | null;
  createdAt: string;
  _count?: { products: number; orders: number };
}

interface UsersManagementClientProps {
  users: ManagedUser[];
  stats: {
    totalUsers: number;
    totalSellers: number;
    totalCustomers: number;
    totalBlocked: number;
  };
  meta: PaginationMeta;
  initialFilters: { searchTerm: string; role: string; status: string };
}

export default function UsersManagementClient({
  users,
  stats,
  meta,
  initialFilters,
}: UsersManagementClientProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();
  const [searchTerm, setSearchTerm] = useState(initialFilters.searchTerm);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [filterSheetOpen, setFilterSheetOpen] = useState(false);

  const activeFilterCount = [
    initialFilters.role !== "ALL",
    initialFilters.status !== "ALL",
  ].filter(Boolean).length;

  const updateFilter = (key: string, value: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (!value || value === "ALL") params.delete(key);
    else params.set(key, value);
    params.set("page", "1");
    startTransition(() => {
      router.push(`?${params.toString()}`);
    });
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    updateFilter("searchTerm", searchTerm.trim());
  };

  const handleRoleChange = async (
    userId: string,
    newRole: "CUSTOMER" | "SELLER" | "ADMIN",
  ) => {
    setBusyId(userId);
    try {
      const res = await updateUserRole(userId, newRole);
      if (!res.success) {
        toast.error(res.message || "Could not change role");
        return;
      }
      toast.success(res.message || `Role updated to ${newRole}`);
      startTransition(() => router.refresh());
    } finally {
      setBusyId(null);
    }
  };

  const handleToggleBlock = async (user: ManagedUser) => {
    const nextStatus = user.status === "BLOCKED" ? "ACTIVE" : "BLOCKED";
    setBusyId(user.id);
    try {
      const res = await updateUserStatus(user.id, nextStatus);
      if (!res.success) {
        toast.error(res.message || "Could not update account status");
        return;
      }
      toast.success(res.message);
      startTransition(() => router.refresh());
    } finally {
      setBusyId(null);
    }
  };

  const columns: Column<ManagedUser>[] = [
    {
      header: "User",
      sortKey: "name",
      accessor: (row) => (
        <div>
          <p className="font-semibold text-foreground">{row.name}</p>
          <p className="text-xs text-muted-foreground">{row.email}</p>
          {row.shopName && (
            <p className="text-[11px] font-medium text-primary">
              Atelier: {row.shopName}
            </p>
          )}
        </div>
      ),
    },
    {
      header: "Role",
      sortKey: "role",
      accessor: (row) => (
        <select
          value={row.role}
          disabled={busyId === row.id}
          onChange={(e) =>
            handleRoleChange(
              row.id,
              e.target.value as "CUSTOMER" | "SELLER" | "ADMIN",
            )
          }
          className="h-8 rounded-lg border border-border-strong bg-card px-2.5 text-xs font-semibold text-foreground focus:outline-none focus:ring-2 focus:ring-ring/30"
        >
          <option value="CUSTOMER">CUSTOMER</option>
          <option value="SELLER">SELLER</option>
          <option value="ADMIN">ADMIN</option>
        </select>
      ),
    },
    {
      header: "Status",
      sortKey: "status",
      accessor: (row) => <StatusBadge status={row.status} />,
    },
    {
      header: "Activity",
      accessor: (row) => (
        <span className="text-xs text-ink-secondary">
          {row._count?.orders ?? 0} orders &middot; {row._count?.products ?? 0}{" "}
          products
        </span>
      ),
    },
    {
      header: "Joined",
      sortKey: "createdAt",
      accessor: (row) => (
        <span className="text-xs text-muted-foreground">
          {formatDate(row.createdAt)}
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <ManagementPageHeader
        eyebrow="Access Control"
        title="Users & Role Management"
        description="Inspect accounts, promote or change user roles, and suspend or restore access in real time."
      />

      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <StatCard
          label="Total Accounts"
          value={stats.totalUsers}
          icon={Users}
          tone="primary"
        />
        <StatCard
          label="Active Sellers"
          value={stats.totalSellers}
          icon={Store}
          tone="accent"
        />
        <StatCard
          label="Customers"
          value={stats.totalCustomers}
          icon={UserCheck}
          tone="success"
        />
        <StatCard
          label="Blocked Accounts"
          value={stats.totalBlocked}
          icon={Ban}
          tone="warning"
        />
      </div>

      {/* Filter Bar */}
      <div className="flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center sm:gap-3">
        <div className="flex w-full items-center gap-2 sm:max-w-xs sm:flex-1">
          <form onSubmit={handleSearch} className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search name, email, shop..."
              className="w-full pl-9"
            />
          </form>

          <Button
            type="button"
            variant="outline"
            onClick={() => setFilterSheetOpen(true)}
            className="shrink-0 sm:hidden"
          >
            <SlidersHorizontal className="h-4 w-4 text-primary" />
            Filter
            {activeFilterCount > 0 && (
              <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-bold text-primary-foreground">
                {activeFilterCount}
              </span>
            )}
          </Button>
        </div>

        <div className="hidden items-center gap-3 sm:flex">
          <select
            value={initialFilters.role}
            onChange={(e) => updateFilter("role", e.target.value)}
            className="h-10 rounded-lg border border-input bg-card px-3 text-sm"
          >
            <option value="ALL">All Roles</option>
            <option value="CUSTOMER">Customers</option>
            <option value="SELLER">Sellers</option>
            <option value="ADMIN">Admins</option>
          </select>

          <select
            value={initialFilters.status}
            onChange={(e) => updateFilter("status", e.target.value)}
            className="h-10 rounded-lg border border-input bg-card px-3 text-sm"
          >
            <option value="ALL">All Statuses</option>
            <option value="ACTIVE">Active</option>
            <option value="BLOCKED">Blocked</option>
          </select>
        </div>
      </div>

      <BottomSheet
        open={filterSheetOpen}
        onClose={() => setFilterSheetOpen(false)}
        title="Filter Users"
        description="Narrow down accounts by role or status"
        footer={
          <div className="flex gap-2">
            <Button
              type="button"
              variant="outline"
              className="flex-1"
              onClick={() => {
                const params = new URLSearchParams(searchParams.toString());
                params.delete("role");
                params.delete("status");
                params.set("page", "1");
                setFilterSheetOpen(false);
                startTransition(() => router.push(`?${params.toString()}`));
              }}
            >
              Reset
            </Button>
            <Button
              type="button"
              className="flex-1"
              onClick={() => setFilterSheetOpen(false)}
            >
              Done
            </Button>
          </div>
        }
      >
        <div className="space-y-5">
          <div>
            <p className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Account Role
            </p>
            <div className="grid grid-cols-2 gap-2">
              {[
                { value: "ALL", label: "All Roles" },
                { value: "CUSTOMER", label: "Customers" },
                { value: "SELLER", label: "Sellers" },
                { value: "ADMIN", label: "Admins" },
              ].map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => {
                    updateFilter("role", opt.value);
                    setFilterSheetOpen(false);
                  }}
                  className={`rounded-xl border px-3 py-2.5 text-xs font-semibold transition cursor-pointer ${
                    initialFilters.role === opt.value
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border bg-card text-foreground hover:bg-secondary"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Account Status
            </p>
            <div className="grid grid-cols-3 gap-2">
              {[
                { value: "ALL", label: "All" },
                { value: "ACTIVE", label: "Active" },
                { value: "BLOCKED", label: "Blocked" },
              ].map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => {
                    updateFilter("status", opt.value);
                    setFilterSheetOpen(false);
                  }}
                  className={`rounded-xl border px-3 py-2.5 text-xs font-semibold transition cursor-pointer ${
                    initialFilters.status === opt.value
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border bg-card text-foreground hover:bg-secondary"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </BottomSheet>

      <ManagementTable
        data={users}
        columns={columns}
        getRowKey={(r) => r.id}
        isRefreshing={isPending}
        emptyMessage="No users match your search."
        customAction={(row) => (
          <Button
            size="sm"
            variant={row.status === "BLOCKED" ? "outline" : "destructive"}
            disabled={busyId === row.id}
            onClick={() => handleToggleBlock(row)}
          >
            {row.status === "BLOCKED" ? (
              <>
                <CheckCircle2 className="h-3.5 w-3.5" />
                Unblock
              </>
            ) : (
              <>
                <Ban className="h-3.5 w-3.5" />
                Block
              </>
            )}
          </Button>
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
