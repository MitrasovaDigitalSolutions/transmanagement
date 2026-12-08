"use client";

import { Info } from "lucide-react";
import { useFormContext, useWatch } from "react-hook-form";
import { FormInput } from "@/components/forms/form-input";
import { FormInputOption } from "@/components/forms/form-input-option";
import { FormSwitch } from "@/components/forms/form-switch";
import { FormTextarea } from "@/components/forms/form-textarea";
import { FormTimePicker } from "@/components/forms/form-time-picker";
import type { OptionItem } from "@/components/ui/input-option";
import { ScheduleDateFields } from "@/features/schedules/components/schedule-date-fields";
import { ScheduleStatusSelector } from "@/features/schedules/components/schedule-status-selector";
import type { ScheduleFormValues } from "@/features/schedules/schemas/schedule.schemas";
import type { ScheduleStatus } from "@/types/domain.types";

interface ScheduleFormFieldsProps {
  isEdit: boolean;
  lockVehicle: boolean;
  vehicleOptions: OptionItem[];
  driverOptions: OptionItem[];
  kondekturOptions: OptionItem[];
}

function getNotesPlaceholder(status: ScheduleStatus): string {
  if (status === "maintenance") {
    return "Contoh: Servis berkala 20.000 km, cek rem & oli";
  }
  if (status === "off") {
    return "Contoh: Perpal di garasi pusat / rotasi armada";
  }
  return "Catatan perjalanan atau instruksi khusus...";
}

export function ScheduleFormFields({
  isEdit,
  lockVehicle,
  vehicleOptions,
  driverOptions,
  kondekturOptions,
}: ScheduleFormFieldsProps): React.JSX.Element {
  const { setValue, control } = useFormContext<ScheduleFormValues>();
  const status = useWatch({ control, name: "status" });
  const assignStandby = useWatch({ control, name: "assign_standby_crew" });

  const isMaintenanceOrOff = status === "maintenance" || status === "off";
  const showCrewFields =
    status === "in_use" || (status === "ready" && assignStandby);

  return (
    <div className="space-y-4">
      <ScheduleDateFields isEdit={isEdit} />

      <FormInputOption<ScheduleFormValues>
        name="vehicle_id"
        label="Unit Kendaraan"
        placeholder="Pilih unit armada..."
        disabled={lockVehicle}
        options={vehicleOptions}
        required
      />

      <ScheduleStatusSelector
        value={status}
        onChange={(nextStatus) => {
          if (nextStatus !== "booked") {
            setValue("status", nextStatus, { shouldValidate: true });
          }
        }}
      />

      {isMaintenanceOrOff ? (
        <div className="flex items-start gap-2 rounded-xl border border-border bg-muted/40 px-3 py-2.5 text-[11px] text-muted-foreground">
          <Info className="mt-0.5 size-4 shrink-0 text-primary" />
          <span>
            Jam, tujuan, dan crew otomatis dikosongkan agar driver/kondektur bebas di-rolling ke unit lain.
          </span>
        </div>
      ) : null}

      {status === "in_use" ? (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <FormTimePicker<ScheduleFormValues>
            name="departure_time"
            label="Jam Berangkat"
            placeholder="Pilih jam..."
            clearable
          />
          <FormInput<ScheduleFormValues>
            name="destination"
            label="Tujuan / Rute"
            placeholder="Contoh: Bandung"
            maxLength={150}
            containerClassName="sm:col-span-2"
          />
        </div>
      ) : null}

      {status === "ready" ? (
        <FormSwitch<ScheduleFormValues>
          name="assign_standby_crew"
          label="Pasang Crew Standby / Batangan"
          description="Opsional: catat awak pegangan jika unit sudah diplot."
        />
      ) : null}

      {showCrewFields ? (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <FormInputOption<ScheduleFormValues>
            name="driver_id"
            label="Driver"
            placeholder="Pilih driver..."
            clearable
            options={driverOptions}
          />
          <FormInputOption<ScheduleFormValues>
            name="kondektur_id"
            label="Kondektur"
            placeholder="Pilih kondektur..."
            clearable
            options={kondekturOptions}
          />
        </div>
      ) : null}

      <FormTextarea<ScheduleFormValues>
        name="notes"
        label="Catatan"
        placeholder={getNotesPlaceholder(status)}
        rows={2}
      />
    </div>
  );
}
