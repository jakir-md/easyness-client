"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useTransition } from "react";
import { Button } from "../ui/button";

interface TablePaginationProps {
  currentPage: number;
  totalPages: number;
  totalItems?: number;
}

export default function TablePagination({
  currentPage,
  totalPages,
  totalItems,
}: TablePaginationProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();

  if (totalPages <= 1 && !totalItems) return null;

  const navigateToPage = (newPage: number) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("page", newPage.toString());
    startTransition(() => {
      router.push(`?${params.toString()}`);
    });
  };

  const changeLimit = (newLimit: string) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("limit", newLimit);
    params.set("page", "1");
    startTransition(() => {
      router.push(`?${params.toString()}`);
    });
  };

  const currentLimit = searchParams.get("limit") || "10";

  return (
    <div className="mt-5 flex flex-col items-center justify-between gap-4 sm:flex-row">
      <p className="text-xs text-muted-foreground">
        Page <strong className="text-foreground">{currentPage}</strong> of{" "}
        <strong className="text-foreground">{Math.max(1, totalPages)}</strong>
        {typeof totalItems === "number" && (
          <>
            {" "}
            &middot; {totalItems} {totalItems === 1 ? "item" : "items"}
          </>
        )}
      </p>

      <div className="flex flex-wrap items-center justify-center gap-1.5 sm:gap-2">
        <Button
          variant="outline"
          size="sm"
          className="px-2.5 sm:px-3"
          onClick={() => navigateToPage(currentPage - 1)}
          disabled={currentPage <= 1 || isPending}
          aria-label="Previous page"
        >
          <ChevronLeft className="h-4 w-4" />
          <span className="hidden sm:inline">Prev</span>
        </Button>

        <div className="flex items-center gap-1">
          {Array.from({ length: Math.min(5, Math.max(1, totalPages)) }, (_, idx) => {
            let pageNumber: number;
            if (totalPages <= 5) {
              pageNumber = idx + 1;
            } else if (currentPage <= 3) {
              pageNumber = idx + 1;
            } else if (currentPage >= totalPages - 2) {
              pageNumber = totalPages - 4 + idx;
            } else {
              pageNumber = currentPage - 2 + idx;
            }

            return (
              <Button
                key={pageNumber}
                variant={pageNumber === currentPage ? "default" : "outline"}
                size="sm"
                className="w-8 px-0 sm:w-9"
                onClick={() => navigateToPage(pageNumber)}
                disabled={isPending}
              >
                {pageNumber}
              </Button>
            );
          })}
        </div>

        <Button
          variant="outline"
          size="sm"
          className="px-2.5 sm:px-3"
          onClick={() => navigateToPage(currentPage + 1)}
          disabled={currentPage >= totalPages || isPending}
          aria-label="Next page"
        >
          <span className="hidden sm:inline">Next</span>
          <ChevronRight className="h-4 w-4" />
        </Button>

        <select
          value={currentLimit}
          onChange={(e) => changeLimit(e.target.value)}
          disabled={isPending}
          aria-label="Items per page"
          className="h-8 rounded-md border border-border-strong bg-card px-2.5 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-ring/30"
        >
          <option value="8">8 / page</option>
          <option value="10">10 / page</option>
          <option value="20">20 / page</option>
          <option value="50">50 / page</option>
        </select>
      </div>
    </div>
  );
}
