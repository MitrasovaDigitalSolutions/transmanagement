"use client";

import { AlertTriangle, CalendarDays } from "lucide-react";
import { useFormContext, useWatch } from "react-hook-form";
import { FormDatePicker } from "@/components/forms/form-date-picker";
import type { ScheduleFormValues } from "@/features/schedules/schemas/schedule.schemas";
import { cn } from "@/lib/utils";
import { daysBetween, formatDateId, shiftDateOnly } from "@/utils/date";

const QUICK_DURATION_DAYS = [1, 2, 3, 7] as const;

interface ScheduleDateFieldsProps {
  isEdit: boolean;
}

export function ScheduleDateFields({
  isEdit,
}: ScheduleDateFieldsProps): React.JSX.Element {
  const { setValue, control } = useFormContext<ScheduleFormValues>();
  const startDate = useWatch({ control, name: "start_date" });
  const endDate = useWatch({ control, name: "end_date" }) ?? "";

  if (isEdit) {
    return (
      <FormDatePicker<ScheduleFormValues>
        name="start_date"
        label="Tanggal Jadwal"
        clearable={false}
        required
      />
    );
  }

  const isInvalidOrder = Boolean(startDate && endDate && endDate < startDate);
  const isMultiDay = Boolean(startDate && endDate && endDate > startDate);
  const rangeDays = isMultiDay ? daysBetween(startDate, endDate) : 1;

  const infoMessage = startDate
    ? `Jadwal 1 hari (${formatDateId(startDate, "d MMM yyyy")}). Kosongkan atau isi tanggal yang sama pada Tanggal Selesai jika hanya 1 hari.`
    : "Kosongkan Tanggal Selesai jika hanya menjadwalkan 1 hari.";

  const handleStartDateChange = (nextStart: string): void => {
    if (endDate && nextStart && endDate < nextStart) {
      setValue("end_date", "", { shouldValidate: true });
    }
  };

  const handleDurationSelect = (days: number): void => {
    if (days <= 1) {
      setValue("end_date", "", { shouldValidate: true });
      return;
    }
    if (!startDate) return;
    setValue("end_date", shiftDateOnly(startDate, days - 1), {
      shouldValidate: true,
    });
  };

  return (
    <div className="space-y-2.5">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <FormDatePicker<ScheduleFormValues>
          name="start_date"
          label="Tanggal Mulai"
          clearable={false}
          onValueChange={handleStartDateChange}
          required
        />
        <FormDatePicker<ScheduleFormValues>
          name="end_date"
          label="Tanggal Selesai (Opsional)"
          placeholder="Opsional (sama dengan mulai)"
          clearable
        />
      </div>

      <div className="flex flex-col gap-1.5 sm:flex-row sm:items-center">
        <span className="text-[11px] font-medium text-muted-foreground sm:mr-0.5">
          Durasi:
        </span>
        <div className="grid w-full grid-cols-4 gap-1.5 sm:flex sm:w-auto sm:flex-wrap">
          {QUICK_DURATION_DAYS.map((days) => {
            const isActive =
              (!isMultiDay && days === 1) || (isMultiDay && rangeDays === days);
            return (
              <button
                key={days}
                type="button"
                disabled={days > 1 && !startDate}
                onClick={() => {
                  handleDurationSelect(days);
                }}
                className={cn(
                  "min-h-9 rounded-lg border py-1.5 text-xs font-semibold transition-colors disabled:opacity-40 sm:min-h-0 sm:px-2.5 sm:py-1 sm:text-[11px]",
                  isActive
                    ? "border-primary bg-primary/10 text-primary"
                    : "border-border bg-card text-muted-foreground hover:border-primary/40 hover:text-foreground"
                )}
              >
                {days} Hari
              </button>
            );
          })}
        </div>
      </div>

      {isMultiDay ? (
        <div className="flex items-start gap-2 rounded-xl border border-amber-500/30 bg-amber-50/70 px-3 py-2.5 text-[11px] text-amber-800 dark:bg-amber-950/50 dark:text-amber-200">
          <AlertTriangle className="mt-0.5 size-4 shrink-0 text-amber-600 dark:text-amber-400" />
          <span>
            Jadwal untuk {rangeDays} hari ({formatDateId(startDate, "d MMM")} –{" "}
            {formatDateId(endDate, "d MMM yyyy")}). Jadwal yang sudah ada pada
            rentang ini akan ditimpa.
          </span>
        </div>
      ) : null}

      {!isMultiDay && !isInvalidOrder ? (
        <div className="flex items-start gap-2 rounded-xl border border-border/70 bg-muted/40 px-3 py-2 text-[11px] text-muted-foreground">
          <CalendarDays className="mt-0.5 size-3.5 shrink-0 text-primary/70" />
          <span>{infoMessage}</span>
        </div>
      ) : null}
    </div>
  );
}
