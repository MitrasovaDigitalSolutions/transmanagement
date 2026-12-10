"use client";

import { AlertCircle, Bus, Search } from "lucide-react";
import { useMemo, useState } from "react";
import { type Path, useFieldArray, useFormContext, useWatch } from "react-hook-form";
import { Input } from "@/components/ui/input";
import type { OptionItem } from "@/components/ui/input-option";
import { SectionCard } from "@/components/ui/section-card";
import { BookingVehicleConfigCard } from "@/features/schedules/components/booking-vehicle-config-card";
import { VehiclePickCard } from "@/features/schedules/components/vehicle-pick-card";
import type {
  BookingFormValues,
  BookingVehicleRowValues,
} from "@/features/schedules/schemas/booking.schemas";
import type { VehicleRangeAvailability } from "@/features/schedules/utils/booking-availability";
import type { Vehicle } from "@/types/domain.types";

interface BookingStepVehiclesProps {
  vehicles: Vehicle[];
  availability: VehicleRangeAvailability[];
  driverOptions: OptionItem[];
  kondekturOptions: OptionItem[];
  canCreateCrew: boolean;
  onCreateCrew: (name: string, targetField: Path<BookingFormValues>) => Promise<void>;
  onToggleVehicle: (vehicleId: string) => void;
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
  onToggleVehicle,
}: BookingStepVehiclesProps): React.JSX.Element {
  const {
    control,
    formState: { errors },
  } = useFormContext<BookingFormValues>();
  const { fields, remove } = useFieldArray({ control, name: "vehicles" });
  const watchedVehicles = useWatch({ control, name: "vehicles" });
  const [search, setSearch] = useState("");

  const vehicleMap = useMemo(
    () => new Map(vehicles.map((v) => [String(v.id), v])),
    [vehicles]
  );

  const selectedIds = new Set(watchedVehicles.map((r) => r.vehicle_id).filter(Boolean));
  const availableCount = availability.filter((item) => item.available).length;

  const filteredAvailability = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return availability;
    return availability.filter(({ vehicle }) => {
      const text = `${vehicle.name} ${vehicle.plate_number} ${vehicle.code}`.toLowerCase();
      return text.includes(q);
    });
  }, [availability, search]);

  const vehiclesError =
    errors.vehicles?.root?.message ??
    (typeof errors.vehicles?.message === "string"
      ? errors.vehicles.message
      : undefined) ??
    errors.vehicles?.[0]?.vehicle_id?.message;

  const assignedRows = fields
    .map((field, index) => ({ field, index, row: watchedVehicles.at(index) }))
    .filter((entry) => Boolean(entry.row?.vehicle_id));

  return (
    <div className="space-y-3">
      <SectionCard
        title="Pilih Armada"
        subtitle={`${availableCount} unit tersedia · ketuk kartu untuk memilih 1 atau lebih bus`}
        icon={Bus}
      >
        {availability.length > 6 ? (
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => { setSearch(e.target.value); }}
              placeholder="Cari nama atau plat bus..."
              className="h-9 rounded-xl pl-8 text-xs"
            />
          </div>
        ) : null}

        {vehiclesError ? (
          <div className="flex items-start gap-2 rounded-xl border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs font-medium text-destructive">
            <AlertCircle className="mt-0.5 size-4 shrink-0" />
            <span>{vehiclesError}</span>
          </div>
        ) : null}

        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {filteredAvailability.map((item) => (
            <VehiclePickCard
              key={item.vehicle.id}
              item={item}
              selected={selectedIds.has(String(item.vehicle.id))}
              onToggle={() => { onToggleVehicle(String(item.vehicle.id)); }}
            />
          ))}
        </div>
      </SectionCard>

      {assignedRows.length > 0 ? (
        <div className="space-y-2.5">
          <p className="px-1 text-[11px] font-extrabold tracking-wide text-muted-foreground uppercase">
            Harga & Kru Armada Terpilih ({assignedRows.length} Unit)
          </p>
          {assignedRows.map(({ field, index, row }) => {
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
                vehicle={row?.vehicle_id ? vehicleMap.get(row.vehicle_id) : undefined}
                canRemove={assignedRows.length > 1}
                driverOptions={rowDriverOptions}
                kondekturOptions={rowKondekturOptions}
                canCreateCrew={canCreateCrew}
                onCreateDriver={(name) => onCreateCrew(name, `vehicles.${index}.driver_id`)}
                onCreateKondektur={(name) => onCreateCrew(name, `vehicles.${index}.kondektur_id`)}
                onRemove={() => { remove(index); }}
              />
            );
          })}
        </div>
      ) : null}
    </div>
  );
}
