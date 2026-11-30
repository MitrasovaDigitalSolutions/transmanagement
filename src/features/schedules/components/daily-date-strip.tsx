"use client";

import { buildQuickDateStrip } from "@/features/schedules/utils/schedule-sorting";
import { cn } from "@/lib/utils";
import { todayJakarta } from "@/utils/date";

interface DailyDateStripProps {
  date: string;
  onDateChange: (nextDate: string) => void;
}

export function DailyDateStrip({
  date,
  onDateChange,
}: DailyDateStripProps): React.JSX.Element {
  const days = buildQuickDateStrip(date, todayJakarta());

  return (
    <div
      role="group"
      aria-label="Pilih cepat tanggal"
      className="no-scrollbar flex gap-1.5 overflow-x-auto pb-0.5 sm:grid sm:grid-cols-7"
    >
      {days.map((item) => (
        <button
          key={item.ymd}
          type="button"
          aria-pressed={item.isSelected}
          onClick={() => {
            onDateChange(item.ymd);
          }}
          className={cn(
            "flex min-w-[68px] shrink-0 flex-col items-center justify-center rounded-xl border px-2 py-1.5 transition-colors sm:min-w-0",
            item.isSelected
              ? "border-primary bg-primary text-primary-foreground shadow-2xs"
              : "border-border bg-muted/35 text-foreground hover:bg-muted",
            !item.isSelected &&
              item.isToday &&
              "border-primary/50 bg-primary/5 text-primary"
          )}
        >
          <span
            className={cn(
              "text-[10px] font-semibold capitalize",
              item.isSelected
                ? "text-primary-foreground/85"
                : "text-muted-foreground"
            )}
          >
            {item.relativeLabel ?? item.dayShort}
          </span>
          <span className="mt-0.5 text-sm leading-none font-extrabold tabular-nums">
            {item.dayNum}
          </span>
        </button>
      ))}
    </div>
  );
}
