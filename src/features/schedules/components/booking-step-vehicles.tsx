"use client";

import { AlertCircle, Bus, Plus } from "lucide-react";
import { useMemo } from "react";
import { type Path, useFieldArray, useFormContext, useWatch } from "react-hook-form";
import { Button } from "@/components/ui/button";
import type { OptionItem } from "@/components/ui/input-option";
import { BookingVehicleConfigCard } from "@/features/schedules/components/booking-vehicle-config-card";
import type {
  BookingFormValues,
  BookingVehicleRowValues,
} from "@/features/schedules/schemas/booking.schemas";
import type { VehicleRangeAvailability } from "@/features/schedules/utils/booking-availability";
import { cn } from "@/lib/utils";
import type { Vehicle } from "@/types/domain.types";

interface BookingStepVehiclesProps {
  vehicles: Vehicle[];
  availability: VehicleRangeAvailability[];
  driverOptions: OptionItem[];
  kondekturOptions: OptionItem[];
  canCreateCrew: boolean;
  onCreateCrew: (name: string, targetField: Path<BookingFormValues>) => Promise<void>;
}

function buildVehicleOptionsForRow(
  availability: VehicleRangeAvailability[],
  watchedVehicles: BookingVehicleRowValues[],
  rowIndex: number
): OptionItem[] {
  const otherSelected = new Set(
    watchedVehicles
      .filter((_, i) => i !== rowIndex)
      .map((r) => r.vehicle_id)
      .filter(Boolean)
  );

  const selectable: OptionItem[] = [];
  const pickedElsewhere: OptionItem[] = [];
  const booked: OptionItem[] = [];

  for (const item of availability) {
    const { vehicle, available, conflictDateLabel } = item;
    const idStr = String(vehicle.id);
    const meta = `${vehicle.seat_capacity} kursi${vehicle.plate_number ? ` · ${vehicle.plate_number}` : ""}`;

    if (!available) {
      booked.push({
        value: idStr,
        label: vehicle.name,
        description: conflictDateLabel
          ? `Sudah dibooking · ${conflictDateLabel}`
          : "Sudah dibooking pada tanggal ini",
        badge: "Terbooking",
        badgeTone: "danger",
        icon: <Bus className="size-3.5 text-rose-500/80" />,
        disabled: true,
      });
    } else if (otherSelected.has(idStr)) {
      pickedElsewhere.push({
        value: idStr,
        label: vehicle.name,
        description: `${meta} · Dipakai di armada lain`,
        badge: "Dipilih",
        badgeTone: "default",
        icon: <Bus className="size-3.5 text-muted-foreground" />,
        disabled: true,
      });
    } else {
      selectable.push({
        value: idStr,
        label: vehicle.name,
        description: meta,
        badge: "Tersedia",
        badgeTone: "success",
        icon: <Bus className="size-3.5 text-emerald-600 dark:text-emerald-400" />,
        disabled: false,
      });
    }
  }

  return [...selectable, ...pickedElsewhere, ...booked];
}

function filterCrewForRow(
  watchedVehicles: BookingVehicleRowValues[],
  index: number,
  driverOptions: OptionItem[],
  kondekturOptions: OptionItem[]
): { rowDriverOptions: OptionItem[]; rowKondekturOptions: OptionItem[] } {
  const current = watchedVehicles.at(index);
  const otherCrew = new Set(
    watchedVehicles
      .filter((_, i) => i !== index)
      .flatMap((r) => [r.driver_id, r.kondektur_id])
      .filter(Boolean)
  );
  return {
    rowDriverOptions: driverOptions.filter(
      (o) => !otherCrew.has(o.value) && o.value !== current?.kondektur_id
    ),
    rowKondekturOptions: kondekturOptions.filter(
      (o) => !otherCrew.has(o.value) && o.value !== current?.driver_id
    ),
  };
}

export function BookingStepVehicles({
  vehicles,
  availability,
  driverOptions,
  kondekturOptions,
  canCreateCrew,
  onCreateCrew,
}: BookingStepVehiclesProps): React.JSX.Element {
  const {
    control,
    formState: { errors },
  } = useFormContext<BookingFormValues>();
  const { fields, prepend, remove } = useFieldArray({ control, name: "vehicles" });
  const watchedVehicles = useWatch({ control, name: "vehicles" });

  const vehicleMap = useMemo(
    () => new Map(vehicles.map((v) => [String(v.id), v])),
    [vehicles]
  );

  const availableCount = availability.filter((item) => item.available).length;
  const assignedCount = watchedVehicles.filter((r) => Boolean(r.vehicle_id)).length;
  const canAddMore = fields.length < availableCount;

  const vehiclesError =
    errors.vehicles?.root?.message ??
    (typeof errors.vehicles?.message === "string"
      ? errors.vehicles.message
      : undefined);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-border bg-card px-3.5 py-2.5 shadow-2xs">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span
            className={cn(
              "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold tabular-nums",
              availableCount > 0
                ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                : "bg-rose-500/15 text-rose-600 dark:text-rose-300"
            )}
          >
            <Bus className="size-3" />
            {availableCount > 0
              ? `${availableCount} unit tersedia`
              : "Semua armada terbooking"}
          </span>
          <span className="text-[11px] font-semibold text-muted-foreground tabular-nums">
            {assignedCount} armada dipilih
          </span>
        </div>

        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={!canAddMore}
          onClick={() => {
            prepend({
              vehicle_id: "",
              price: "",
              dp_amount: "",
              driver_id: "",
              kondektur_id: "",
            });
          }}
          className="h-8 gap-1 rounded-xl px-2.5 text-xs font-semibold"
        >
          <Plus className="size-3.5" />
          <span>Tambah Armada</span>
        </Button>
      </div>

      {vehiclesError ? (
        <div className="flex items-start gap-2 rounded-xl border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs font-medium text-destructive">
          <AlertCircle className="mt-0.5 size-4 shrink-0" />
          <span>{vehiclesError}</span>
        </div>
      ) : null}

      <div className="space-y-2.5">
        {fields.map((field, index) => {
          const row = watchedVehicles.at(index);
          const vehicleOptions = buildVehicleOptionsForRow(
            availability,
            watchedVehicles,
            index
          );
          const { rowDriverOptions, rowKondekturOptions } = filterCrewForRow(
            watchedVehicles,
            index,
            driverOptions,
            kondekturOptions
          );

          return (
            <BookingVehicleConfigCard
              key={field.id}
              index={index}
              displayNumber={fields.length - index}
              vehicle={row?.vehicle_id ? vehicleMap.get(row.vehicle_id) : undefined}
              canRemove={fields.length > 1}
              vehicleOptions={vehicleOptions}
              driverOptions={rowDriverOptions}
              kondekturOptions={rowKondekturOptions}
              canCreateCrew={canCreateCrew}
              onCreateDriver={(name) => onCreateCrew(name, `vehicles.${index}.driver_id`)}
              onCreateKondektur={(name) => onCreateCrew(name, `vehicles.${index}.kondektur_id`)}
              onRemove={() => {
                remove(index);
              }}
            />
          );
        })}
      </div>
    </div>
  );
}
