"use client";

import { AlertCircle, Bus, Plus, Trash2 } from "lucide-react";
import { useMemo } from "react";
import { useFieldArray, useFormContext, useWatch } from "react-hook-form";
import { FormInputOption } from "@/components/forms/form-input-option";
import { Button } from "@/components/ui/button";
import type { OptionItem } from "@/components/ui/input-option";
import type {
  BookingFormValues,
  BookingVehicleRowValues,
} from "@/features/schedules/schemas/booking.schemas";
import type { Vehicle } from "@/types/domain.types";

interface BookingVehiclesFieldsProps {
  vehicles: Vehicle[];
  vehicleOptions: OptionItem[];
  driverOptions: OptionItem[];
  kondekturOptions: OptionItem[];
}

function getRowFilteredOptions(
  watchedVehicles: BookingVehicleRowValues[],
  index: number,
  vehicleOptions: OptionItem[],
  driverOptions: OptionItem[],
  kondekturOptions: OptionItem[]
): {
  rowVehicleOptions: OptionItem[];
  rowDriverOptions: OptionItem[];
  rowKondekturOptions: OptionItem[];
} {
  const currentRow = watchedVehicles.at(index);
  const otherVehicleIds = new Set(
    watchedVehicles
      .filter((_, i) => i !== index)
      .map((r) => r.vehicle_id)
      .filter(Boolean)
  );
  const otherCrewIds = new Set(
    watchedVehicles
      .filter((_, i) => i !== index)
      .flatMap((r) => [r.driver_id, r.kondektur_id])
      .filter(Boolean)
  );

  return {
    rowVehicleOptions: vehicleOptions.filter((o) => !otherVehicleIds.has(o.value)),
    rowDriverOptions: driverOptions.filter(
      (o) => !otherCrewIds.has(o.value) && o.value !== currentRow?.kondektur_id
    ),
    rowKondekturOptions: kondekturOptions.filter(
      (o) => !otherCrewIds.has(o.value) && o.value !== currentRow?.driver_id
    ),
  };
}

export function BookingVehiclesFields({
  vehicles,
  vehicleOptions,
  driverOptions,
  kondekturOptions,
}: BookingVehiclesFieldsProps): React.JSX.Element {
  const { control, formState: { errors } } = useFormContext<BookingFormValues>();
  const { fields, append, remove } = useFieldArray({ control, name: "vehicles" });
  const watchedVehicles = useWatch({ control, name: "vehicles" });
  const vehicleMap = useMemo(() => new Map(vehicles.map((v) => [String(v.id), v])), [vehicles]);
  const availableCount = useMemo(() => vehicleOptions.filter((opt) => !opt.disabled).length, [vehicleOptions]);
  const vehiclesRootError =
    errors.vehicles?.root?.message ??
    (typeof errors.vehicles?.message === "string" ? errors.vehicles.message : undefined);

  return (
    <section className="space-y-3 rounded-2xl border border-border bg-card p-3.5 shadow-2xs">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="flex size-6 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-[11px] font-extrabold text-primary">
            2
          </span>
          <div>
            <h3 className="flex items-center gap-1.5 text-xs font-extrabold text-foreground">
              <Bus className="size-3.5 text-primary" />
              <span>Armada & Crew ({fields.length} Unit)</span>
            </h3>
            <p className="text-[11px] text-muted-foreground">
              {availableCount} armada tersedia pada tanggal dipilih · crew opsional.
            </p>
          </div>
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => {
            append({ vehicle_id: "", driver_id: "", kondektur_id: "" });
          }}
          className="h-8 shrink-0 gap-1 rounded-lg px-2.5 text-xs font-semibold"
        >
          <Plus className="size-3.5" />
          <span>Tambah Bus</span>
        </Button>
      </div>

      {vehiclesRootError ? (
        <div className="flex items-start gap-2 rounded-xl border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs font-medium text-destructive">
          <AlertCircle className="mt-0.5 size-4 shrink-0" />
          <span>{vehiclesRootError}</span>
        </div>
      ) : null}

      <div className="space-y-2.5">
        {fields.map((field, index) => {
          const currentRow = watchedVehicles.at(index);
          const selectedVehicle = currentRow?.vehicle_id
            ? vehicleMap.get(currentRow.vehicle_id)
            : undefined;
          const { rowVehicleOptions, rowDriverOptions, rowKondekturOptions } =
            getRowFilteredOptions(
              watchedVehicles,
              index,
              vehicleOptions,
              driverOptions,
              kondekturOptions
            );

          return (
            <div
              key={field.id}
              className="space-y-2.5 rounded-xl border border-border/80 bg-muted/20 p-3"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex min-w-0 items-center gap-2">
                  {selectedVehicle?.thumbnail_url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={selectedVehicle.thumbnail_url}
                      alt={selectedVehicle.name}
                      className="size-8 shrink-0 rounded-lg border border-border object-cover"
                    />
                  ) : (
                    <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
                      <Bus className="size-4" />
                    </div>
                  )}
                  <span className="truncate text-xs font-bold text-foreground">
                    Armada #{index + 1}
                    {selectedVehicle ? ` · ${selectedVehicle.code}` : ""}
                  </span>
                </div>

                {fields.length > 1 ? (
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    aria-label={`Hapus armada ${index + 1}`}
                    onClick={() => {
                      remove(index);
                    }}
                    className="size-7 rounded-lg text-muted-foreground hover:text-destructive"
                  >
                    <Trash2 className="size-3.5" />
                  </Button>
                ) : null}
              </div>

              <FormInputOption<BookingFormValues>
                name={`vehicles.${index}.vehicle_id`}
                label="Unit Kendaraan"
                placeholder="Pilih unit armada yang tersedia..."
                searchPlaceholder="Cari kode / plat bus..."
                options={rowVehicleOptions}
                required
              />

              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <FormInputOption<BookingFormValues>
                  name={`vehicles.${index}.driver_id`}
                  label="Driver (Opsional)"
                  placeholder="Pilih driver..."
                  clearable
                  options={rowDriverOptions}
                />
                <FormInputOption<BookingFormValues>
                  name={`vehicles.${index}.kondektur_id`}
                  label="Kondektur / Co-Driver (Opsional)"
                  placeholder="Pilih kondektur..."
                  clearable
                  options={rowKondekturOptions}
                />
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
