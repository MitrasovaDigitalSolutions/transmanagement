"use client";

import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { DailyScheduleItem, DailyScheduleMeta } from "@/types/domain.types";

interface DailySummaryStripProps {
  meta: DailyScheduleMeta;
  items: DailyScheduleItem[];
}

export function DailySummaryStrip({
  meta,
  items,
}: DailySummaryStripProps): React.JSX.Element {
  const inUseCount = items.filter((i) => i.status === "in_use").length;
  const maintenanceCount = items.filter((i) => i.status === "maintenance").length;
  const offCount = items.filter((i) => i.status === "off").length;

  const stats = [
    { label: "Total Unit", value: meta.total, tone: "text-foreground" },
    { label: "Siap", value: meta.ready, tone: "text-emerald-600 dark:text-emerald-400" },
    { label: "Bertugas", value: inUseCount, tone: "text-blue-600 dark:text-blue-400" },
    { label: "Perawatan", value: maintenanceCount, tone: "text-amber-600 dark:text-amber-400" },
    { label: "Libur", value: offCount, tone: "text-muted-foreground" },
    { label: "Tercatat", value: meta.recorded, tone: "text-primary" },
  ];

  return (
    <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-6">
      {stats.map((stat) => (
        <Card
          key={stat.label}
          className="rounded-xl border border-border bg-card px-3 py-2.5 shadow-2xs"
        >
          <p className="text-[11px] font-semibold text-muted-foreground">
            {stat.label}
          </p>
          <p className={cn("mt-0.5 text-lg font-extrabold tabular-nums", stat.tone)}>
            {stat.value}
          </p>
        </Card>
      ))}
    </div>
  );
}
