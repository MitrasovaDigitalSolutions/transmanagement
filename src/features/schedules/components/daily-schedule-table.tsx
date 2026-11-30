"use client";

import { DailyDispatchRow } from "@/features/schedules/components/daily-dispatch-row";
import type { DailyScheduleItem } from "@/types/domain.types";

interface DailyScheduleTableProps {
  items: DailyScheduleItem[];
  onSelect: (item: DailyScheduleItem) => void;
}

export function DailyScheduleTable({
  items,
  onSelect,
}: DailyScheduleTableProps): React.JSX.Element {
  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-2xs">
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left">
          <thead className="border-b border-border bg-muted/50 text-[11px] font-bold tracking-wider text-muted-foreground uppercase">
            <tr>
              <th className="px-3.5 py-2.5">Jam</th>
              <th className="px-3.5 py-2.5">Tujuan & Catatan</th>
              <th className="px-3.5 py-2.5">Kendaraan</th>
              <th className="px-3.5 py-2.5">Awak Bertugas</th>
              <th className="px-3.5 py-2.5">Status</th>
              <th className="w-8 px-2 py-2.5" />
            </tr>
          </thead>
          <tbody>
            {items.map((item) => (
              <DailyDispatchRow
                key={item.vehicle.id}
                item={item}
                onSelect={onSelect}
              />
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
