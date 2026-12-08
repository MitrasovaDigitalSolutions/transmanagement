"use client";

import { CalendarDays } from "lucide-react";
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
    <section className="space-y-3 rounded-2xl border border-border bg-card p-3.5 shadow-2xs">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="flex size-6 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-[11px] font-extrabold text-primary">
            1
          </span>
          <div>
            <h3 className="flex items-center gap-1.5 text-xs font-extrabold text-foreground">
              <CalendarDays className="size-3.5 text-primary" />
              <span>Tanggal & Perjalanan</span>
            </h3>
            <p className="text-[11px] text-muted-foreground">
              Pilih tanggal dulu agar ketersediaan armada otomatis terdeteksi.
            </p>
          </div>
        </div>
        {totalDays > 0 ? (
          <span className="shrink-0 rounded-full bg-primary/10 px-2.5 py-0.5 text-[11px] font-bold text-primary">
            {totalDays} hari
          </span>
        ) : null}
      </div>

      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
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
          Durasi cepat:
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
                  "min-h-8 rounded-lg border py-1 text-xs font-semibold transition-colors disabled:opacity-40 sm:min-h-0 sm:px-2.5 sm:text-[11px]",
                  isActive
                    ? "border-primary bg-primary/10 text-primary"
                    : "border-border bg-muted/30 text-muted-foreground hover:border-primary/40 hover:text-foreground"
                )}
              >
                {days} Hari
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
        <FormTimePicker<BookingFormValues>
          name="departure_time"
          label="Jam Berangkat"
          placeholder="Opsional"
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

      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
        <FormInput<BookingFormValues>
          name="pickup_point"
          label="Titik Jemput (Opsional)"
          placeholder="Contoh: Depan Balai Kota"
          maxLength={150}
          containerClassName="sm:col-span-2"
        />
        <FormInput<BookingFormValues>
          name="passenger_count"
          label="Penumpang"
          placeholder="Contoh: 45"
          inputMode="numeric"
        />
      </div>
    </section>
  );
}
