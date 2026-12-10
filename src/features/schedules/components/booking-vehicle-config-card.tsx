"use client";

import { Bus, Trash2 } from "lucide-react";
import { FormInputOption } from "@/components/forms/form-input-option";
import { FormNominalInput } from "@/components/forms/form-nominal-input";
import { Button } from "@/components/ui/button";
import type { OptionItem } from "@/components/ui/input-option";
import type { BookingFormValues } from "@/features/schedules/schemas/booking.schemas";
import { getCardAccent } from "@/lib/card-accents";
import { cn } from "@/lib/utils";
import type { Vehicle } from "@/types/domain.types";

interface BookingVehicleConfigCardProps {
  index: number;
  displayNumber?: number;
  vehicle?: Vehicle;
  canRemove: boolean;
  vehicleOptions: OptionItem[];
  driverOptions: OptionItem[];
  kondekturOptions: OptionItem[];
  canCreateCrew: boolean;
  onCreateDriver: (name: string) => Promise<void>;
  onCreateKondektur: (name: string) => Promise<void>;
  onRemove: () => void;
}

export function BookingVehicleConfigCard({
  index,
  displayNumber,
  vehicle,
  canRemove,
  vehicleOptions,
  driverOptions,
  kondekturOptions,
  canCreateCrew,
  onCreateDriver,
  onCreateKondektur,
  onRemove,
}: BookingVehicleConfigCardProps): React.JSX.Element {
  const unitLabel = `Armada #${displayNumber ?? index + 1}`;
  const accent = getCardAccent((displayNumber ?? index + 1) - 1);
  return (
    <div className={cn("space-y-2.5 rounded-2xl border bg-card p-3 shadow-2xs", accent.leftBorder)}>
      <div className="flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2">
          <div className={cn("flex size-8 shrink-0 items-center justify-center rounded-xl", accent.iconBg)}>
            <Bus className="size-4" />
          </div>
          <div className="min-w-0">
            <p className="truncate text-xs font-extrabold text-foreground">
              {vehicle ? vehicle.name : unitLabel}
            </p>
            <p className="truncate text-[11px] text-muted-foreground">
              {vehicle
                ? `${vehicle.seat_capacity} kursi${vehicle.plate_number ? ` · ${vehicle.plate_number}` : ""}`
                : "Pilih unit bus untuk perjalanan ini"}
            </p>
          </div>
        </div>

        {canRemove ? (
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            aria-label={`Hapus armada ${index + 1}`}
            onClick={onRemove}
            className="size-8 rounded-lg text-muted-foreground hover:text-destructive"
          >
            <Trash2 className="size-3.5" />
          </Button>
        ) : null}
      </div>

      <FormInputOption<BookingFormValues>
        name={`vehicles.${index}.vehicle_id`}
        label="Armada"
        required
        searchable
        placeholder="Pilih armada yang tersedia..."
        searchPlaceholder="Cari nama, plat, atau kapasitas bus..."
        emptyText="Armada tidak ditemukan."
        leftIcon={<Bus className="size-3.5" />}
        options={vehicleOptions}
      />

      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        <FormNominalInput<BookingFormValues>
          name={`vehicles.${index}.price`}
          label="Harga Sewa"
          placeholder="0"
          required
        />
        <FormNominalInput<BookingFormValues>
          name={`vehicles.${index}.dp_amount`}
          label="DP Armada (Opsional)"
          placeholder="0"
        />
      </div>

      <div className="grid grid-cols-1 gap-2.5 border-t border-border/60 pt-2.5 sm:grid-cols-2">
        <FormInputOption<BookingFormValues>
          name={`vehicles.${index}.driver_id`}
          label="Driver (Opsional)"
          placeholder="Pilih atau ketik nama driver..."
          searchPlaceholder="Ketik nama driver..."
          searchable
          clearable
          options={driverOptions}
          onCreateOption={canCreateCrew ? onCreateDriver : undefined}
          createLabel={(q) => `Tambah driver "${q}"`}
        />
        <FormInputOption<BookingFormValues>
          name={`vehicles.${index}.kondektur_id`}
          label="Kondektur / Co-Driver (Opsional)"
          placeholder="Pilih atau ketik nama kondektur..."
          searchPlaceholder="Ketik nama kondektur..."
          searchable
          clearable
          options={kondekturOptions}
          onCreateOption={canCreateCrew ? onCreateKondektur : undefined}
          createLabel={(q) => `Tambah kondektur "${q}"`}
        />
      </div>
    </div>
  );
}
