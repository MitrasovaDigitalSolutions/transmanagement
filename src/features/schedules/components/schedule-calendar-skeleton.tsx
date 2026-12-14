import type * as React from "react";
import { Skeleton } from "@/components/ui/skeleton";

interface ScheduleCalendarSkeletonProps {
  showToolbar?: boolean;
  viewMode?: "month" | "agenda";
}

function renderCalendarToolbarSkeleton(): React.JSX.Element {
  return (
    <div className="space-y-2.5 rounded-2xl border border-border bg-card p-3 shadow-2xs sm:p-3.5">
      <div className="flex flex-col gap-2 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-center gap-1.5">
          <Skeleton className="size-9 rounded-xl sm:size-8" />
          <Skeleton className="h-9 flex-1 rounded-xl sm:h-8 sm:w-44 sm:flex-none" />
          <Skeleton className="size-9 rounded-xl sm:size-8" />
          <Skeleton className="h-9 w-20 rounded-xl sm:h-8" />
        </div>
        <div className="flex items-center gap-2">
          <Skeleton className="h-9 w-28 rounded-xl sm:h-8" />
          <Skeleton className="h-9 w-20 rounded-xl sm:h-8" />
          <Skeleton className="h-9 flex-1 rounded-xl sm:h-8 sm:w-32 sm:flex-none" />
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <Skeleton className="h-8 w-32 rounded-xl" />
        <Skeleton className="h-8 w-56 rounded-full" />
      </div>
    </div>
  );
}

function renderAgendaGroupSkeleton(groupIndex: number): React.JSX.Element {
  return (
    <div
      key={groupIndex}
      className="space-y-2.5 rounded-2xl border border-border bg-card p-3.5 shadow-2xs"
    >
      <Skeleton className="h-4 w-44 rounded-md" />
      {Array.from({ length: 3 }, (_, idx) => (
        <div
          key={idx}
          className="flex items-center justify-between gap-3 rounded-xl border border-border/70 p-2.5"
        >
          <div className="flex items-center gap-2.5">
            <Skeleton className="size-8 rounded-lg" />
            <div className="space-y-1.5">
              <Skeleton className="h-3.5 w-36 rounded-md" />
              <Skeleton className="h-3 w-24 rounded-md" />
            </div>
          </div>
          <Skeleton className="h-5 w-16 rounded-full" />
        </div>
      ))}
    </div>
  );
}

function renderAgendaSkeleton(): React.JSX.Element {
  return (
    <div className="space-y-3">
      {Array.from({ length: 2 }, (_, idx) => renderAgendaGroupSkeleton(idx))}
    </div>
  );
}

function renderDesktopCellSkeleton(idx: number): React.JSX.Element {
  const hasPrimaryChip = idx % 4 === 1;
  const hasSecondaryChip = idx % 7 === 3;

  return (
    <div key={idx} className="h-24 space-y-1.5 p-2">
      <div className="flex items-center justify-between">
        <Skeleton className="h-4 w-6 rounded-md" />
        {hasPrimaryChip ? <Skeleton className="h-4 w-12 rounded-full" /> : null}
      </div>
      {hasPrimaryChip ? <Skeleton className="h-4 w-full rounded-md" /> : null}
      {hasSecondaryChip ? <Skeleton className="h-4 w-4/5 rounded-md" /> : null}
    </div>
  );
}

function renderMonthDesktopSkeleton(): React.JSX.Element {
  return (
    <div className="hidden overflow-hidden rounded-2xl border border-border bg-card shadow-2xs md:block">
      <div className="grid grid-cols-7 border-b border-border bg-muted/60 py-2.5">
        {Array.from({ length: 7 }, (_, idx) => (
          <div key={idx} className="flex justify-center">
            <Skeleton className="h-3.5 w-10 rounded-md" />
          </div>
        ))}
      </div>
      <div className="grid grid-cols-7 divide-x divide-y divide-border/70">
        {Array.from({ length: 35 }, (_, idx) => renderDesktopCellSkeleton(idx))}
      </div>
    </div>
  );
}

function renderMonthMobileSkeleton(): React.JSX.Element {
  return (
    <div className="space-y-3 md:hidden">
      <div className="space-y-2 rounded-2xl border border-border bg-card p-3 shadow-2xs">
        <div className="grid grid-cols-7 gap-1.5">
          {Array.from({ length: 7 }, (_, idx) => (
            <div key={idx} className="flex justify-center">
              <Skeleton className="h-3 w-7 rounded-md" />
            </div>
          ))}
        </div>
        <div className="grid grid-cols-7 gap-1.5">
          {Array.from({ length: 35 }, (_, idx) => (
            <Skeleton key={idx} className="h-8 rounded-lg" />
          ))}
        </div>
      </div>

      {renderAgendaGroupSkeleton(0)}
    </div>
  );
}

/** Realistic loading skeleton matching Kalender desktop 7x5 grid, mobile calendar, and agenda views. */
export function ScheduleCalendarSkeleton({
  showToolbar = false,
  viewMode = "month",
}: ScheduleCalendarSkeletonProps): React.JSX.Element {
  return (
    <div role="status" aria-label="Memuat kalender jadwal" className="space-y-4">
      {showToolbar ? renderCalendarToolbarSkeleton() : null}
      {viewMode === "agenda" ? (
        renderAgendaSkeleton()
      ) : (
        <>
          {renderMonthDesktopSkeleton()}
          {renderMonthMobileSkeleton()}
        </>
      )}
    </div>
  );
}
