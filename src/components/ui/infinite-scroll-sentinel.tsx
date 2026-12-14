"use client";

import { Loader2, RotateCcw } from "lucide-react";
import { useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

interface InfiniteScrollSentinelProps {
  hasMore: boolean;
  isLoading: boolean;
  error?: string | null;
  loadedCount: number;
  totalCount: number;
  itemLabel?: string;
  onLoadMore: () => void;
  rootMargin?: string;
}

/** IntersectionObserver sentinel + fallback button for mobile infinite-scroll lists. */
export function InfiniteScrollSentinel({
  hasMore,
  isLoading,
  error = null,
  loadedCount,
  totalCount,
  itemLabel = "data",
  onLoadMore,
  rootMargin = "240px",
}: InfiniteScrollSentinelProps): React.JSX.Element | null {
  const sentinelRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = sentinelRef.current;
    if (!el || !hasMore || isLoading || Boolean(error)) return;
    if (typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (
          entries.some((entry) => entry.isIntersecting) &&
          el.offsetParent !== null
        ) {
          onLoadMore();
        }
      },
      { rootMargin }
    );

    observer.observe(el);
    return () => {
      observer.disconnect();
    };
  }, [error, hasMore, isLoading, onLoadMore, rootMargin]);

  if (loadedCount === 0 && !isLoading && !error) {
    return null;
  }

  return (
    <div ref={sentinelRef} className="space-y-2.5 pt-1 pb-2">
      {isLoading ? (
        <div role="status" aria-label={`Memuat ${itemLabel} lainnya`} className="space-y-2.5">
          <Skeleton className="h-20 w-full rounded-2xl" />
          <p className="flex items-center justify-center gap-1.5 text-xs font-medium text-muted-foreground">
            <Loader2 className="size-3.5 animate-spin text-primary" />
            <span>Memuat {itemLabel} lainnya...</span>
          </p>
        </div>
      ) : null}

      {!isLoading && error ? (
        <div className="flex items-center justify-between gap-2 rounded-2xl border border-rose-500/25 bg-rose-500/5 px-3.5 py-2.5 text-xs">
          <span className="min-w-0 truncate font-medium text-rose-600 dark:text-rose-400">
            {error}
          </span>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onLoadMore}
            className="h-8 shrink-0 gap-1.5 rounded-xl px-3 text-xs font-semibold"
          >
            <RotateCcw className="size-3" />
            <span>Coba lagi</span>
          </Button>
        </div>
      ) : null}

      {!isLoading && !error && hasMore ? (
        <div className="flex flex-col items-center gap-2 pt-1">
          <p className="text-[11px] text-muted-foreground tabular-nums">
            Menampilkan {loadedCount} dari {totalCount} {itemLabel}
          </p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onLoadMore}
            className="h-8 rounded-xl px-4 text-xs font-semibold"
          >
            Muat lebih banyak
          </Button>
        </div>
      ) : null}

      {!isLoading && !error && !hasMore && totalCount > 0 ? (
        <p className="py-1 text-center text-[11px] text-muted-foreground tabular-nums">
          Semua {totalCount} {itemLabel} ditampilkan
        </p>
      ) : null}
    </div>
  );
}
