"use client";

import { ChevronDown, ChevronUp } from "lucide-react";
import { useState } from "react";
import { FleetAvailabilityCard } from "@/components/domain/fleet-availability-card";
import type { DailyScheduleItem } from "@/types/domain.types";

interface DailyReadyGridProps {
  items: DailyScheduleItem[];
  canCreate: boolean;
  onSelect: (item: DailyScheduleItem) => void;
}

export function DailyReadyGrid({
  items,
  canCreate,
  onSelect,
}: DailyReadyGridProps): React.JSX.Element {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <section className="space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="size-2 rounded-full bg-emerald-500" />
          <h2 className="text-xs font-extrabold tracking-wide text-foreground uppercase">
            Armada Tersedia
          </h2>
          <span className="rounded-full bg-emerald-500/10 px-2 py-0.5 text-[11px] font-bold text-emerald-700 tabular-nums dark:text-emerald-300">
            {items.length} unit
          </span>
        </div>

        <button
          type="button"
          onClick={() => {
            setCollapsed((prev) => !prev);
          }}
          className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-semibold text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
        >
          <span>{collapsed ? "Tampilkan" : "Sembunyikan"}</span>
          {collapsed ? (
            <ChevronDown className="size-3.5" />
          ) : (
            <ChevronUp className="size-3.5" />
          )}
        </button>
      </div>

      {!collapsed ? (
        <div className="grid grid-cols-1 gap-2 md:grid-cols-2 xl:grid-cols-3">
          {items.map((item) => {
            const { vehicle, schedule } = item;
            return (
              <FleetAvailabilityCard
                key={vehicle.id}
                name={vehicle.name}
                code={vehicle.code}
                plateNumber={vehicle.plate_number}
                vehicleType={vehicle.vehicle_type?.name}
                seatCapacity={vehicle.seat_capacity}
                thumbnailUrl={vehicle.thumbnail_url}
                action={canCreate ? "add" : "view"}
                onClick={() => { onSelect(item); }}
              />
            );
          })}
        </div>
      ) : null}
    </section>
  );
}
