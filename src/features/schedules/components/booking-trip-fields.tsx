"use client";

import { useFormContext, useWatch } from "react-hook-form";
import { FormDatePicker } from "@/components/forms/form-date-picker";
import { FormInput } from "@/components/forms/form-input";
import { FormTimePicker } from "@/components/forms/form-time-picker";
import type { BookingFormValues } from "@/features/schedules/schemas/booking.schemas";
import { countBookingDays } from "@/features/schedules/utils/booking-helpers";
import { cn } from "@/lib/utils";
import { shiftDateOnly } from "@/utils/date";

const QUICK_DURATION_DAYS = [1, 2, 3, 7] as const;

export function BookingTripFields(): React.JSX.Element {
  const { setValue, control } = useFormContext<BookingFormValues>();
  const startDate = useWatch({ control, name: "start_date" });
  const endDate = useWatch({ control, name: "end_date" });

  const totalDays = countBookingDays(startDate, endDate);

  const handleStartDateChange = (nextStart: string): void => {
    if (!nextStart) return;
    if (!endDate || endDate < nextStart) {
      setValue("end_date", nextStart, { shouldValidate: true });
    }
  };

  const handleDurationSelect = (days: number): void => {
    if (!startDate) return;
    setValue("end_date", shiftDateOnly(startDate, days - 1), {
      shouldValidate: true,
    });
  };

  return (
    <div className="space-y-3 rounded-xl border border-border/80 bg-muted/20 p-3">
      <p className="text-xs font-bold tracking-wide text-foreground uppercase">
        Jadwal Perjalanan
      </p>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <FormDatePicker<BookingFormValues>
          name="start_date"
          label="Tanggal Mulai"
          clearable={false}
          onValueChange={handleStartDateChange}
          required
        />
        <FormDatePicker<BookingFormValues>
          name="end_date"
          label="Tanggal Selesai"
          clearable={false}
          required
        />
      </div>

      <div className="flex flex-col gap-1.5 sm:flex-row sm:items-center">
        <span className="text-[11px] font-medium text-muted-foreground sm:mr-0.5">
          Durasi:
        </span>
        <div className="grid w-full grid-cols-4 gap-1.5 sm:flex sm:w-auto sm:flex-wrap">
          {QUICK_DURATION_DAYS.map((days) => {
            const isActive = totalDays === days;
            return (
              <button
                key={days}
                type="button"
                disabled={!startDate}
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

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <FormTimePicker<BookingFormValues>
          name="departure_time"
          label="Jam Berangkat"
          placeholder="Pilih jam..."
          clearable
        />
        <FormInput<BookingFormValues>
          name="destination"
          label="Tujuan / Rute"
          placeholder="Contoh: Bandung - Lembang"
          maxLength={150}
          containerClassName="sm:col-span-2"
        />
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <FormInput<BookingFormValues>
          name="pickup_point"
          label="Titik Jemput (Opsional)"
          placeholder="Contoh: Depan Balai Kota / Bandara"
          maxLength={150}
          containerClassName="sm:col-span-2"
        />
        <FormInput<BookingFormValues>
          name="passenger_count"
          label="Jumlah Penumpang"
          placeholder="Contoh: 45"
          inputMode="numeric"
        />
      </div>
    </div>
  );
}
