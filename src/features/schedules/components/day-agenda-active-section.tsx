"use client";

import { CheckCircle2 } from "lucide-react";
import { MobileAgendaItem } from "@/features/schedules/components/mobile-agenda-item";
import type { DayDetailRow } from "@/features/schedules/utils/schedule-sorting";

interface DayAgendaActiveSectionProps {
  rows: DayDetailRow[];
  onSelectRow: (row: DayDetailRow) => void;
}

export function DayAgendaActiveSection({
  rows,
  onSelectRow,
}: DayAgendaActiveSectionProps): React.JSX.Element {
  if (rows.length === 0) {
    return (
      <div className="flex items-center gap-2 rounded-xl border border-emerald-500/25 bg-emerald-500/5 px-3 py-2.5 text-xs font-medium text-emerald-800 dark:text-emerald-300">
        <CheckCircle2 className="size-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
        <span>Semua unit tersedia (siap) pada tanggal ini.</span>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-1.5">
        <span className="size-2 rounded-full bg-blue-500" />
        <span className="text-[11px] font-extrabold tracking-wide text-foreground uppercase">
          Digunakan & Tidak Tersedia
        </span>
        <span className="rounded-full bg-blue-500/10 px-2 py-0.5 text-[10px] font-bold text-blue-700 tabular-nums dark:text-blue-300">
          {rows.length} unit
        </span>
      </div>
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        {rows.map((row) => (
          <MobileAgendaItem
            key={row.vehicle.id}
            vehicle={row.vehicle}
            schedule={row.schedule}
            status={row.status}
            onClick={() => {
              onSelectRow(row);
            }}
          />
        ))}
      </div>
    </div>
  );
}
