"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { PaginationMeta } from "@/types/http.types";

interface MediaPaginationProps {
  meta: PaginationMeta;
  onPageChange: (page: number) => void;
}

export function MediaPagination({
  meta,
  onPageChange,
}: MediaPaginationProps): React.JSX.Element | null {
  if (meta.total <= 0) {
    return null;
  }

  const startItem = (meta.current_page - 1) * meta.per_page + 1;
  const endItem = Math.min(meta.current_page * meta.per_page, meta.total);

  return (
    <div className="flex flex-col items-center justify-between gap-2 rounded-2xl border border-border bg-card px-4 py-3 text-xs text-muted-foreground sm:flex-row">
      <span className="tabular-nums">
        Menampilkan{" "}
        <strong className="text-foreground">
          {startItem}–{endItem}
        </strong>{" "}
        dari <strong className="text-foreground">{meta.total}</strong> media
      </span>
      {meta.last_page > 1 ? (
        <div className="flex items-center gap-1.5">
          <Button
            type="button"
            variant="outline"
            size="icon-sm"
            disabled={meta.current_page <= 1}
            onClick={() => {
              onPageChange(meta.current_page - 1);
            }}
          >
            <ChevronLeft className="size-4" />
          </Button>
          <span className="px-2 font-semibold tabular-nums">
            {meta.current_page} / {meta.last_page}
          </span>
          <Button
            type="button"
            variant="outline"
            size="icon-sm"
            disabled={meta.current_page >= meta.last_page}
            onClick={() => {
              onPageChange(meta.current_page + 1);
            }}
          >
            <ChevronRight className="size-4" />
          </Button>
        </div>
      ) : null}
    </div>
  );
}
