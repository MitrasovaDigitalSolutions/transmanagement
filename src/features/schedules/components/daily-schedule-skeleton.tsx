import type * as React from "react";
import { Skeleton } from "@/components/ui/skeleton";

interface DailyScheduleSkeletonProps {
  showToolbar?: boolean;
}

function renderToolbarSkeleton(): React.JSX.Element {
  return (
    <div className="space-y-2.5 rounded-2xl border border-border bg-card p-3 shadow-2xs sm:p-3.5">
      <div className="flex flex-col gap-2 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-center gap-1.5">
          <Skeleton className="size-9 rounded-xl sm:size-8" />
          <Skeleton className="h-9 flex-1 rounded-xl sm:h-8 sm:w-48 sm:flex-none" />
          <Skeleton className="size-9 rounded-xl sm:size-8" />
          <Skeleton className="h-9 w-20 rounded-xl sm:h-8" />
        </div>
        <div className="flex items-center gap-2">
          <Skeleton className="h-9 w-24 rounded-xl sm:h-8" />
          <Skeleton className="h-9 flex-1 rounded-xl sm:h-8 sm:w-32 sm:flex-none" />
        </div>
      </div>

      <div className="grid grid-cols-7 gap-1.5">
        {Array.from({ length: 7 }, (_, i) => (
          <Skeleton key={i} className="h-11 rounded-xl" />
        ))}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <Skeleton className="h-9 w-full rounded-xl sm:h-8 sm:w-64" />
        <Skeleton className="h-8 w-56 rounded-full" />
      </div>
    </div>
  );
}

function renderDispatchRowSkeleton(index: number): React.JSX.Element {
  return (
    <div
      key={index}
      className="flex items-center justify-between gap-4 border-t border-border/70 px-4 py-3"
    >
      <div className="flex min-w-0 items-center gap-3">
        <Skeleton className="size-9 shrink-0 rounded-xl" />
        <div className="space-y-1.5">
          <Skeleton className="h-3.5 w-32 rounded-md" />
          <Skeleton className="h-3 w-24 rounded-md" />
        </div>
      </div>
      <div className="hidden space-y-1.5 lg:block">
        <Skeleton className="h-3.5 w-40 rounded-md" />
        <Skeleton className="h-3 w-28 rounded-md" />
      </div>
      <Skeleton className="h-3.5 w-24 rounded-md" />
      <Skeleton className="h-6 w-20 rounded-full" />
    </div>
  );
}

function renderMobileCardSkeleton(index: number): React.JSX.Element {
  return (
    <div
      key={index}
      className="space-y-2.5 rounded-2xl border border-border bg-card p-3.5 shadow-2xs"
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <Skeleton className="size-9 rounded-xl" />
          <div className="space-y-1.5">
            <Skeleton className="h-3.5 w-32 rounded-md" />
            <Skeleton className="h-3 w-24 rounded-md" />
          </div>
        </div>
        <Skeleton className="h-6 w-20 rounded-full" />
      </div>
      <Skeleton className="h-3.5 w-3/4 rounded-md" />
      <Skeleton className="h-3 w-1/2 rounded-md" />
    </div>
  );
}

function renderDispatchSkeleton(): React.JSX.Element {
  return (
    <section className="space-y-2.5">
      <div className="flex items-center gap-2">
        <Skeleton className="h-4 w-48 rounded-md" />
        <Skeleton className="h-5 w-14 rounded-full" />
      </div>

      <div className="hidden overflow-hidden rounded-2xl border border-border bg-card shadow-2xs md:block">
        <div className="bg-muted/60 px-4 py-2.5">
          <Skeleton className="h-3 w-full max-w-xl rounded-md" />
        </div>
        {Array.from({ length: 4 }, (_, i) => renderDispatchRowSkeleton(i))}
      </div>

      <div className="space-y-2.5 md:hidden">
        {Array.from({ length: 3 }, (_, i) => renderMobileCardSkeleton(i))}
      </div>
    </section>
  );
}

function renderReadySkeleton(): React.JSX.Element {
  return (
    <section className="space-y-2.5">
      <div className="flex items-center gap-2">
        <Skeleton className="h-4 w-36 rounded-md" />
        <Skeleton className="h-5 w-14 rounded-full" />
      </div>

      <div className="grid gap-2.5 sm:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 6 }, (_, i) => (
          <div
            key={i}
            className="flex items-center justify-between gap-3 rounded-2xl border border-border bg-card p-3 shadow-2xs"
          >
            <div className="flex min-w-0 items-center gap-3">
              <Skeleton className="size-10 shrink-0 rounded-xl" />
              <div className="space-y-1.5">
                <Skeleton className="h-3.5 w-28 rounded-md" />
                <Skeleton className="h-3 w-20 rounded-md" />
              </div>
            </div>
            <Skeleton className="size-8 shrink-0 rounded-xl" />
          </div>
        ))}
      </div>
    </section>
  );
}

/** Realistic loading skeleton matching Jadwal Harian toolbar, dispatch list, and ready fleet grid. */
export function DailyScheduleSkeleton({
  showToolbar = false,
}: DailyScheduleSkeletonProps): React.JSX.Element {
  return (
    <div role="status" aria-label="Memuat jadwal harian" className="space-y-4">
      {showToolbar ? renderToolbarSkeleton() : null}
      <div className="space-y-5">
        {renderDispatchSkeleton()}
        {renderReadySkeleton()}
      </div>
    </div>
  );
}
