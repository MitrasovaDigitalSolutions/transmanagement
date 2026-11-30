"use client";

import { SCHEDULE_STATUS_META } from "@/features/schedules/utils/schedule-helpers";
import { cn } from "@/lib/utils";
import type { ScheduleStatus } from "@/types/domain.types";

interface ScheduleStatusFilterPillsProps {
  value: string;
  onChange: (val: string) => void;
  className?: string;
}

const FILTER_OPTIONS: {
  value: string;
  label: string;
  status?: ScheduleStatus;
}[] = [
  { value: "", label: "Semua" },
  { value: "in_use", label: "Bertugas", status: "in_use" },
  { value: "maintenance", label: "Perawatan", status: "maintenance" },
  { value: "off", label: "Libur", status: "off" },
  { value: "ready", label: "Siap", status: "ready" },
];

export function ScheduleStatusFilterPills({
  value,
  onChange,
  className,
}: ScheduleStatusFilterPillsProps): React.JSX.Element {
  return (
    <div
      role="group"
      aria-label="Filter status armada"
      className={cn(
        "no-scrollbar flex items-center gap-1.5 overflow-x-auto pb-0.5",
        className
      )}
    >
      {FILTER_OPTIONS.map((opt) => {
        const isActive = value === opt.value;
        const dotClass = opt.status
          ? SCHEDULE_STATUS_META[opt.status].dotClass
          : "";

        return (
          <button
            key={opt.value || "all"}
            type="button"
            aria-pressed={isActive}
            onClick={() => {
              onChange(opt.value);
            }}
            className={cn(
              "inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-semibold transition-colors",
              isActive
                ? "border-primary bg-primary text-primary-foreground shadow-2xs"
                : "border-border bg-muted/40 text-muted-foreground hover:border-border/80 hover:text-foreground"
            )}
          >
            {opt.status ? (
              <span
                className={cn(
                  "size-1.5 shrink-0 rounded-full",
                  isActive ? "bg-primary-foreground" : dotClass
                )}
              />
            ) : null}
            <span>{opt.label}</span>
          </button>
        );
      })}
    </div>
  );
}
