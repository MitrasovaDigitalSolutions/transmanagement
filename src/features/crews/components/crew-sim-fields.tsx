"use client";

import { FormDatePicker } from "@/components/forms/form-date-picker";
import { FormInput } from "@/components/forms/form-input";
import { FormInputOption } from "@/components/forms/form-input-option";
import type { CrewFormValues } from "@/features/crews/schemas/crew.schemas";

const SIM_OPTIONS = [
  { value: "A", label: "SIM A" },
  { value: "B1", label: "SIM B1" },
  { value: "B2", label: "SIM B2" },
  { value: "C", label: "SIM C" },
];

export function CrewSimFields(): React.JSX.Element {
  return (
    <div className="space-y-4 rounded-xl border border-border bg-muted/30 p-4">
      <div>
        <p className="text-xs font-bold text-foreground">
          Informasi SIM (Opsional)
        </p>
        <p className="text-[11px] text-muted-foreground">
          Isi jika crew memiliki SIM untuk keperluan penugasan sebagai driver.
        </p>
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <FormInputOption<CrewFormValues>
          name="sim_type"
          label="Jenis SIM"
          placeholder="Pilih jenis SIM"
          searchable={false}
          clearable
          options={SIM_OPTIONS}
        />
        <FormInput<CrewFormValues>
          name="sim_number"
          label="Nomor SIM"
          placeholder="1234-5678-9012"
          maxLength={30}
        />
        <FormDatePicker<CrewFormValues>
          name="sim_expires_at"
          label="Masa Berlaku SIM"
          placeholder="Pilih tanggal..."
          clearable
        />
      </div>
    </div>
  );
}
