"use client";

import { SCHEDULE_STATUS_META } from "@/features/schedules/utils/schedule-helpers";
import { cn } from "@/lib/utils";
import type { ScheduleStatus } from "@/types/domain.types";

const STATUSES: ScheduleStatus[] = ["ready", "in_use", "maintenance", "off"];

export function ScheduleStatusLegend(): React.JSX.Element {
  return (
    <div className="flex flex-wrap items-center gap-3 border-t border-border pt-2.5 text-[11px] text-muted-foreground">
      <span className="font-semibold text-foreground/80">Legenda:</span>
      {STATUSES.map((st) => {
        const meta = SCHEDULE_STATUS_META[st];
        return (
          <span key={st} className="inline-flex items-center gap-1.5">
            <span className={cn("size-2 rounded-full", meta.dotClass)} />
            <span>{meta.label}</span>
          </span>
        );
      })}
    </div>
  );
}
