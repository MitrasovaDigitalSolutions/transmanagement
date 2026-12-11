"use client";

import { Bus, ChevronDown, ChevronUp, Plus } from "lucide-react";
import { useState } from "react";
import { StatusChip } from "@/components/domain/status-chip";
import { SmartImage } from "@/components/shared/smart-image";
import type { DailyScheduleItem } from "@/types/domain.types";
import { toStorageProxyUrl } from "@/utils/media";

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
            const thumb = toStorageProxyUrl(vehicle.thumbnail_url);

            return (
              <button
                key={vehicle.id}
                type="button"
                onClick={() => {
                  onSelect(item);
                }}
                className="group relative flex items-center justify-between gap-2.5 overflow-hidden rounded-xl border border-border border-l-4 border-l-emerald-500 bg-card p-2.5 text-left shadow-2xs transition-colors hover:border-primary/40 hover:bg-muted/30"
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  {thumb ? (
                    <SmartImage
                      src={thumb}
                      alt={vehicle.name}
                      width={36}
                      height={36}
                      className="size-9 shrink-0 rounded-lg border border-border object-cover"
                    />
                  ) : (
                    <div className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-border bg-muted text-muted-foreground">
                      <Bus className="size-4" />
                    </div>
                  )}

                  <div className="min-w-0">
                    <p className="truncate text-xs font-extrabold text-foreground">
                      {vehicle.name}
                    </p>
                    <p className="truncate text-[11px] text-muted-foreground">
                      {vehicle.plate_number} · {vehicle.vehicle_type?.name ?? "Unit"} ·{" "}
                      {vehicle.seat_capacity} kursi
                    </p>
                    {schedule?.driver ? (
                      <p className="truncate text-[10px] font-medium text-emerald-700 dark:text-emerald-300">
                        Standby: {schedule.driver.name}
                      </p>
                    ) : null}
                  </div>
                </div>

                <div className="flex shrink-0 flex-col items-end gap-1">
                  <StatusChip status="ready" />
                  {canCreate ? (
                    <span className="absolute inset-y-0 right-0 flex w-12 translate-x-full items-center justify-center border-l border-primary/15 bg-primary text-primary-foreground opacity-0 transition-all duration-200 group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:opacity-100">
                      <Plus className="size-4" />
                      <span className="sr-only">Buat booking untuk {vehicle.name}</span>
                    </span>
                  ) : null}
                </div>
              </button>
            );
          })}
        </div>
      ) : null}
    </section>
  );
}
