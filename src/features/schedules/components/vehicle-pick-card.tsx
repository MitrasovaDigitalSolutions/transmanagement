"use client";

import { Bus, Check } from "lucide-react";
import { StatusChip } from "@/components/domain/status-chip";
import type { VehicleRangeAvailability } from "@/features/schedules/utils/booking-availability";
import { cn } from "@/lib/utils";

interface VehiclePickCardProps {
  item: VehicleRangeAvailability;
  selected: boolean;
  onToggle: () => void;
}

export function VehiclePickCard({
  item,
  selected,
  onToggle,
}: VehiclePickCardProps): React.JSX.Element {
  const { vehicle, available, conflictDateLabel } = item;

  return (
    <button
      type="button"
      disabled={!available}
      aria-pressed={selected}
      onClick={onToggle}
      className={cn(
        "flex w-full items-center gap-3 rounded-2xl border p-3 text-left transition-all",
        !available && "cursor-not-allowed border-border/70 bg-muted/40 opacity-60",
        available &&
          !selected &&
          "border-border bg-card hover:border-primary/40 hover:bg-muted/20",
        available &&
          selected &&
          "border-primary bg-primary/5 ring-1 ring-primary"
      )}
    >
      {vehicle.thumbnail_url ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={vehicle.thumbnail_url}
          alt={vehicle.name}
          className="size-11 shrink-0 rounded-xl border border-border object-cover"
        />
      ) : (
        <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-muted text-muted-foreground">
          <Bus className="size-5" />
        </div>
      )}

      <div className="min-w-0 flex-1 space-y-0.5">
        <p className="truncate text-xs font-extrabold text-foreground">
          {vehicle.name}
        </p>
        <p className="truncate text-[11px] text-muted-foreground">
          {vehicle.seat_capacity} kursi
          {vehicle.plate_number ? ` · ${vehicle.plate_number}` : ""}
        </p>

        {!available ? (
          <div className="flex flex-wrap items-center gap-1.5 pt-1">
            <StatusChip status="booked" />
            {conflictDateLabel ? (
              <span className="text-[10px] font-medium text-muted-foreground">
                {conflictDateLabel}
              </span>
            ) : null}
          </div>
        ) : null}
      </div>

      {available ? (
        <span
          aria-hidden="true"
          className={cn(
            "flex size-5 shrink-0 items-center justify-center rounded-full border transition-colors",
            selected
              ? "border-primary bg-primary text-primary-foreground"
              : "border-border bg-background"
          )}
        >
          {selected ? <Check className="size-3 stroke-[3]" /> : null}
        </span>
      ) : null}
    </button>
  );
}
