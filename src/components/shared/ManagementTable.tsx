"use client";

import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  Edit,
  Eye,
  Loader2,
  MoreHorizontal,
  Trash2,
} from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { createPortal } from "react-dom";
import { Button } from "../ui/button";

export interface Column<T> {
  header: string;
  accessor: keyof T | ((row: T) => React.ReactNode);
  classname?: string;
  sortKey?: string;
}

interface ManagementTableProps<T> {
  data: T[];
  columns: Column<T>[];
  onEdit?: (row: T) => void;
  onDelete?: (row: T) => void;
  onView?: (row: T) => void;
  customAction?: (row: T) => React.ReactNode;
  getRowKey: (row: T) => string | number;
  emptyMessage?: string;
  isRefreshing?: boolean;
}

export function ManagementTable<T>({
  data,
  columns,
  onEdit,
  onDelete,
  onView,
  customAction,
  getRowKey,
  emptyMessage = "No records found.",
  isRefreshing,
}: ManagementTableProps<T>) {
  const hasMenuActions = Boolean(onEdit || onDelete || onView);
  const hasAnyActions = Boolean(hasMenuActions || customAction);
  const router = useRouter();
  const params = useSearchParams();
  const [, startTransition] = useTransition();

  const [openRowId, setOpenRowId] = useState<string | number | null>(null);
  const [menuPos, setMenuPos] = useState({ top: 0, left: 0 });

  const handleOpenMenu = (e: React.MouseEvent, rowId: string | number) => {
    e.stopPropagation();
    if (openRowId === rowId) {
      setOpenRowId(null);
      return;
    }
    const rect = e.currentTarget.getBoundingClientRect();
    const menuWidth = 160;
    const clampedLeft = Math.min(
      window.innerWidth - menuWidth - 12,
      Math.max(12, rect.right - menuWidth),
    );
    setMenuPos({
      top: rect.bottom + window.scrollY + 4,
      left: clampedLeft + window.scrollX,
    });
    setOpenRowId(rowId);
  };

  useEffect(() => {
    if (openRowId === null) return;
    const close = () => setOpenRowId(null);
    window.addEventListener("scroll", close, true);
    window.addEventListener("resize", close);
    return () => {
      window.removeEventListener("scroll", close, true);
      window.removeEventListener("resize", close);
    };
  }, [openRowId]);

  const currentSortBy = params.get("sortBy") || "";
  const currentSortOrder = params.get("sortOrder") || "desc";
  const sortableColumns = columns.filter((col) => Boolean(col.sortKey));

  const handleSort = (sortKey: string) => {
    const searchParams = new URLSearchParams(params.toString());
    if (currentSortBy === sortKey) {
      searchParams.set("sortOrder", currentSortOrder === "asc" ? "desc" : "asc");
    } else {
      searchParams.set("sortBy", sortKey);
      searchParams.set("sortOrder", "desc");
    }
    searchParams.set("page", "1");
    startTransition(() => {
      router.push(`?${searchParams.toString()}`);
    });
  };

  const renderTableSortIcon = (sortKey?: string) => {
    if (!sortKey) return null;
    if (currentSortBy !== sortKey) {
      return <ArrowUpDown className="ml-1.5 h-3.5 w-3.5 text-muted-foreground" />;
    }
    return currentSortOrder === "desc" ? (
      <ArrowDown className="ml-1.5 h-3.5 w-3.5 text-primary" />
    ) : (
      <ArrowUp className="ml-1.5 h-3.5 w-3.5 text-primary" />
    );
  };

  const renderPillSortIcon = (sortKey: string) => {
    if (currentSortBy !== sortKey) {
      return <ArrowUpDown className="h-3.5 w-3.5 text-muted-foreground" />;
    }
    return currentSortOrder === "desc" ? (
      <ArrowDown className="h-3.5 w-3.5 text-primary-foreground" />
    ) : (
      <ArrowUp className="h-3.5 w-3.5 text-primary-foreground" />
    );
  };

  const renderCell = (col: Column<T>, item: T) =>
    typeof col.accessor === "function"
      ? col.accessor(item)
      : String(item[col.accessor] ?? "");

  const primaryCol = columns[0];
  const detailCols = columns.slice(1);

  return (
    <div className="relative w-full">
      {isRefreshing && (
        <div className="absolute inset-0 z-10 flex items-center justify-center rounded-2xl bg-card/70 backdrop-blur-[1px]">
          <div className="flex items-center gap-2 rounded-full border border-border bg-card px-4 py-2 text-xs font-medium text-foreground shadow-sm">
            <Loader2 className="h-4 w-4 animate-spin text-primary" />
            Updating...
          </div>
        </div>
      )}

      {/* ============================================================
          PHONE VIEW (< md): Responsive Stacked Cards (zero truncation)
         ============================================================ */}
      <div className="space-y-3.5 md:hidden">
        {sortableColumns.length > 0 && data.length > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              Sort:
            </span>
            {sortableColumns.map((col) => {
              const active = currentSortBy === col.sortKey;
              return (
                <button
                  key={col.sortKey}
                  type="button"
                  onClick={() => handleSort(col.sortKey!)}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition cursor-pointer ${
                    active
                      ? "border-primary bg-primary text-primary-foreground shadow-xs"
                      : "border-border bg-card text-ink-secondary hover:border-primary/40 hover:text-foreground"
                  }`}
                >
                  <span>{col.header}</span>
                  {renderPillSortIcon(col.sortKey!)}
                </button>
              );
            })}
          </div>
        )}

        {data.length === 0 ? (
          <div className="surface-card rounded-2xl px-5 py-10 text-center text-sm text-muted-foreground">
            {emptyMessage}
          </div>
        ) : (
          data.map((item) => {
            const rowKey = getRowKey(item);
            return (
              <div
                key={rowKey}
                className="surface-card rounded-2xl p-4 transition-all"
              >
                {primaryCol && (
                  <div className="min-w-0">
                    <p className="mb-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                      {primaryCol.header}
                    </p>
                    <div className="min-w-0 break-words text-sm text-foreground">
                      {renderCell(primaryCol, item)}
                    </div>
                  </div>
                )}

                {detailCols.length > 0 && (
                  <div className="mt-3.5 grid grid-cols-2 gap-x-4 gap-y-3 border-t border-border/70 pt-3.5">
                    {detailCols.map((col, idx) => (
                      <div
                        key={idx}
                        className={`min-w-0 ${
                          detailCols.length % 2 === 1 && idx === 0
                            ? "col-span-2"
                            : ""
                        }`}
                      >
                        <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                          {col.header}
                        </p>
                        <div className="mt-1 min-w-0 break-words text-xs text-foreground">
                          {renderCell(col, item)}
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {hasAnyActions && (
                  <div className="mt-3.5 flex flex-wrap items-center justify-end gap-2 border-t border-border/70 pt-3">
                    {customAction && customAction(item)}
                    {onView && (
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() => onView(item)}
                      >
                        <Eye className="h-3.5 w-3.5" />
                        View
                      </Button>
                    )}
                    {onEdit && (
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() => onEdit(item)}
                      >
                        <Edit className="h-3.5 w-3.5" />
                        Edit
                      </Button>
                    )}
                    {onDelete && (
                      <Button
                        type="button"
                        size="sm"
                        variant="ghost"
                        className="text-destructive hover:bg-destructive-soft hover:text-destructive"
                        onClick={() => onDelete(item)}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Delete
                      </Button>
                    )}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* ============================================================
          TABLET & DESKTOP VIEW (md+): Full Sortable Data Table
         ============================================================ */}
      <div className="surface-card hidden w-full overflow-hidden rounded-2xl md:block">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-border bg-secondary/70 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                {columns.map((column, idx) => (
                  <th
                    key={idx}
                    className={`px-4 py-3.5 whitespace-nowrap lg:px-5 ${column.classname || ""}`}
                  >
                    {column.sortKey ? (
                      <button
                        type="button"
                        onClick={() => handleSort(column.sortKey!)}
                        className="inline-flex items-center transition-colors hover:text-foreground cursor-pointer"
                      >
                        {column.header}
                        {renderTableSortIcon(column.sortKey)}
                      </button>
                    ) : (
                      column.header
                    )}
                  </th>
                ))}
                {hasAnyActions && (
                  <th className="w-[88px] px-4 py-3.5 text-right lg:px-5">
                    Actions
                  </th>
                )}
              </tr>
            </thead>

            <tbody className="divide-y divide-border">
              {data.length === 0 ? (
                <tr>
                  <td
                    colSpan={columns.length + (hasAnyActions ? 1 : 0)}
                    className="px-5 py-12 text-center text-sm text-muted-foreground"
                  >
                    {emptyMessage}
                  </td>
                </tr>
              ) : (
                data.map((item) => {
                  const rowKey = getRowKey(item);
                  return (
                    <tr
                      key={rowKey}
                      className="transition-colors hover:bg-secondary/40"
                    >
                      {columns.map((col, idx) => (
                        <td
                          key={idx}
                          className={`px-4 py-4 align-middle text-foreground lg:px-5 ${col.classname || ""}`}
                        >
                          {renderCell(col, item)}
                        </td>
                      ))}

                      {hasAnyActions && (
                        <td className="px-4 py-4 text-right align-middle lg:px-5">
                          <div className="inline-flex items-center justify-end gap-1.5">
                            {customAction && customAction(item)}
                            {hasMenuActions && (
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={(e) => handleOpenMenu(e, rowKey)}
                                aria-label="Open row actions"
                              >
                                <MoreHorizontal className="h-4 w-4" />
                              </Button>
                            )}
                          </div>

                          {openRowId === rowKey &&
                            typeof document !== "undefined" &&
                            createPortal(
                              <>
                                <div
                                  className="fixed inset-0 z-50"
                                  onClick={() => setOpenRowId(null)}
                                />
                                <div
                                  style={{
                                    top: `${menuPos.top}px`,
                                    left: `${menuPos.left}px`,
                                  }}
                                  className="absolute z-50 w-40 overflow-hidden rounded-xl border border-border bg-card py-1 shadow-lg animate-in fade-in-0 zoom-in-95"
                                >
                                  {onView && (
                                    <button
                                      type="button"
                                      onClick={() => {
                                        onView(item);
                                        setOpenRowId(null);
                                      }}
                                      className="flex w-full items-center gap-2.5 px-3.5 py-2 text-sm text-foreground transition-colors hover:bg-secondary cursor-pointer"
                                    >
                                      <Eye className="h-4 w-4 text-muted-foreground" />
                                      View
                                    </button>
                                  )}
                                  {onEdit && (
                                    <button
                                      type="button"
                                      onClick={() => {
                                        onEdit(item);
                                        setOpenRowId(null);
                                      }}
                                      className="flex w-full items-center gap-2.5 px-3.5 py-2 text-sm text-foreground transition-colors hover:bg-secondary cursor-pointer"
                                    >
                                      <Edit className="h-4 w-4 text-muted-foreground" />
                                      Edit
                                    </button>
                                  )}
                                  {onDelete && (
                                    <button
                                      type="button"
                                      onClick={() => {
                                        onDelete(item);
                                        setOpenRowId(null);
                                      }}
                                      className="flex w-full items-center gap-2.5 px-3.5 py-2 text-sm text-destructive transition-colors hover:bg-destructive-soft cursor-pointer"
                                    >
                                      <Trash2 className="h-4 w-4" />
                                      Delete
                                    </button>
                                  )}
                                </div>
                              </>,
                              document.body,
                            )}
                        </td>
                      )}
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
