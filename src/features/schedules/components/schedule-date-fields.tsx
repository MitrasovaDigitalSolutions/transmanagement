"use client";

import { AlertTriangle } from "lucide-react";
import { useFormContext, useWatch } from "react-hook-form";
import { FormDatePicker } from "@/components/forms/form-date-picker";
import type { ScheduleFormValues } from "@/features/schedules/schemas/schedule.schemas";
import { cn } from "@/lib/utils";
import { daysBetween } from "@/utils/date";

interface ScheduleDateFieldsProps {
  isEdit: boolean;
}

export function ScheduleDateFields({
  isEdit,
}: ScheduleDateFieldsProps): React.JSX.Element {
  const { setValue, control } = useFormContext<ScheduleFormValues>();
  const mode = useWatch({ control, name: "mode" });
  const startDate = useWatch({ control, name: "start_date" });
  const endDate = useWatch({ control, name: "end_date" });

  const rangeDays =
    mode === "range" && startDate && endDate && endDate >= startDate
      ? daysBetween(startDate, endDate)
      : 0;

  return (
    <div className="space-y-3">
      {!isEdit ? (
        <div className="grid grid-cols-2 gap-2 rounded-xl bg-muted p-1">
          {[
            { value: "single" as const, label: "Satu Tanggal" },
            { value: "range" as const, label: "Rentang Tanggal" },
          ].map((tab) => (
            <button
              key={tab.value}
              type="button"
              onClick={() => {
                setValue("mode", tab.value, { shouldValidate: true });
              }}
              className={cn(
                "rounded-lg py-1.5 text-xs font-semibold transition-colors",
                mode === tab.value
                  ? "bg-card text-foreground shadow-2xs"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>
      ) : null}

      {mode === "single" ? (
        <FormDatePicker<ScheduleFormValues>
          name="schedule_date"
          label="Tanggal Jadwal"
          clearable={false}
          required
        />
      ) : (
        <div className="space-y-3">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <FormDatePicker<ScheduleFormValues>
              name="start_date"
              label="Tanggal Mulai"
              clearable={false}
              required
            />
            <FormDatePicker<ScheduleFormValues>
              name="end_date"
              label="Tanggal Selesai"
              clearable={false}
              required
            />
          </div>
          <div className="flex items-start gap-2 rounded-xl border border-amber-500/30 bg-amber-50/70 px-3 py-2.5 text-[11px] text-amber-800 dark:bg-amber-950/50 dark:text-amber-200">
            <AlertTriangle className="mt-0.5 size-4 shrink-0 text-amber-600 dark:text-amber-400" />
            <span>
              Rentang akan menimpa jadwal yang sudah ada di tanggal tersebut.
              {rangeDays > 0 ? ` (${rangeDays} hari terpilih)` : ""}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
