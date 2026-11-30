"use client";

import { SCHEDULE_STATUS_META } from "@/features/schedules/utils/schedule-helpers";
import { cn } from "@/lib/utils";
import type { ScheduleStatus } from "@/types/domain.types";

interface ScheduleStatusSelectorProps {
  value: ScheduleStatus;
  onChange: (status: ScheduleStatus) => void;
}

const STATUS_LIST: ScheduleStatus[] = ["in_use", "ready", "maintenance", "off"];

export function ScheduleStatusSelector({
  value,
  onChange,
}: ScheduleStatusSelectorProps): React.JSX.Element {
  return (
    <div className="space-y-1.5">
      <span className="block text-xs font-semibold text-foreground/90">
        Status Armada <span className="text-rose-500">*</span>
      </span>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {STATUS_LIST.map((itemStatus) => {
          const meta = SCHEDULE_STATUS_META[itemStatus];
          const active = value === itemStatus;
          return (
            <button
              key={itemStatus}
              type="button"
              onClick={() => {
                onChange(itemStatus);
              }}
              className={cn(
                "flex min-h-10 items-center gap-2 rounded-xl border px-3 py-2.5 text-xs font-semibold transition-all sm:min-h-0 sm:py-2",
                active
                  ? cn(meta.cellClass, "ring-2 ring-primary/30")
                  : "border-border bg-card text-muted-foreground hover:border-ring/50 hover:text-foreground"
              )}
            >
              <span
                className={cn("size-2 shrink-0 rounded-full", meta.dotClass)}
              />
              <span className="truncate">{meta.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
