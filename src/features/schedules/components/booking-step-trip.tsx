"use client";

import { AlertCircle, Bus, CalendarDays, Check, MapPin } from "lucide-react";
import { useFormContext, useWatch } from "react-hook-form";
import { StatusChip } from "@/components/domain/status-chip";
import { FormDatePicker } from "@/components/forms/form-date-picker";
import { FormInput } from "@/components/forms/form-input";
import { FormTimePicker } from "@/components/forms/form-time-picker";
import { SectionCard } from "@/components/ui/section-card";
import type { BookingFormValues } from "@/features/schedules/schemas/booking.schemas";
import type { VehicleRangeAvailability } from "@/features/schedules/utils/booking-availability";
import { countBookingDays } from "@/features/schedules/utils/booking-helpers";
import { cn } from "@/lib/utils";
import { formatDateId, shiftDateOnly } from "@/utils/date";

const QUICK_DURATION_DAYS = [1, 2, 3, 7] as const;

interface BookingStepTripProps {
  availability: VehicleRangeAvailability[];
  onToggleVehicleFromPreview: (vehicleId: string) => void;
}

function renderAvailableBanner(
  availability: VehicleRangeAvailability[],
  selectedIds: Set<string>,
  startDate: string,
  dateRangeLabel: string,
  onToggle: (id: string) => void
): React.JSX.Element {
  const availableList = availability.filter((item) => item.available);
  const isEmpty = availableList.length === 0;

  if (isEmpty) {
    return (
      <div
        role="alert"
        className="rounded-xl border border-rose-500/35 bg-rose-500/10 px-3 py-2.5 text-rose-950 dark:border-rose-500/30 dark:bg-rose-950/35 dark:text-rose-100"
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-1.5">
            <AlertCircle className="size-3.5 shrink-0 text-rose-600 dark:text-rose-400" />
            <span className="truncate text-xs font-bold text-rose-900 dark:text-rose-100">
              Bus yang tersedia
            </span>
          </div>
          <StatusChip status="cancelled" label="Penuh" className="shrink-0" />
        </div>
        <p className="mt-1 text-[11px] leading-snug text-rose-800/90 dark:text-rose-200/90">
          <strong className="font-semibold">
            {startDate
              ? `Semua armada penuh pada ${dateRangeLabel}.`
              : "Tidak ada armada tersedia."}
          </strong>{" "}
          Geser atau ubah tanggal untuk cek jadwal kosong.
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-primary/25 bg-primary/5 px-3 py-2.5">
      <div className="flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-1.5 text-xs">
          <Bus className="size-3.5 shrink-0 text-primary" />
          <span className="truncate font-bold text-foreground">
            Bus yang tersedia
          </span>
          {startDate ? (
            <span className="hidden truncate text-[11px] text-muted-foreground tabular-nums sm:inline">
              · {dateRangeLabel}
            </span>
          ) : null}
        </div>
        <StatusChip
          status="ready"
          label={`${availableList.length}/${availability.length} Unit`}
          className="shrink-0"
        />
      </div>

      <div className="mt-2 flex flex-wrap gap-1.5">
        {availableList.map(({ vehicle }) => {
          const isChosen = selectedIds.has(String(vehicle.id));
          return (
            <button
              key={vehicle.id}
              type="button"
              onClick={() => {
                onToggle(String(vehicle.id));
              }}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-lg border px-2 py-1 text-[11px] font-semibold transition-colors",
                isChosen
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-card text-foreground hover:border-primary/40"
              )}
            >
              {isChosen ? <Check className="size-3" /> : null}
              <span>{vehicle.name}</span>
              <span
                className={cn(
                  "text-[10px] tabular-nums",
                  isChosen
                    ? "text-primary-foreground/80"
                    : "text-muted-foreground"
                )}
              >
                {vehicle.seat_capacity} seat
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function BookingStepTrip({
  availability,
  onToggleVehicleFromPreview,
}: BookingStepTripProps): React.JSX.Element {
  const { setValue, control } = useFormContext<BookingFormValues>();
  const startDate = useWatch({ control, name: "start_date" });
  const endDate = useWatch({ control, name: "end_date" });
  const selectedRows = useWatch({ control, name: "vehicles" });

  const totalDays = countBookingDays(startDate, endDate);
  const selectedIds = new Set(
    selectedRows.map((row) => row.vehicle_id).filter(Boolean)
  );
  const dateRangeLabel =
    startDate && endDate && endDate > startDate
      ? `${formatDateId(startDate, "d MMM")} – ${formatDateId(endDate, "d MMM")}`
      : formatDateId(startDate, "d MMM yyyy");

  const handleStartDateChange = (nextStart: string): void => {
    if (!nextStart) return;
    if (!endDate || endDate < nextStart) {
      setValue("end_date", nextStart, { shouldValidate: true });
    }
  };

  return (
    <div className="space-y-3">
      <SectionCard
        title="Tanggal Keberangkatan"
        icon={CalendarDays}
        action={
          totalDays > 0 ? (
            <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-[11px] font-bold text-primary">
              {totalDays} hari
            </span>
          ) : undefined
        }
      >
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
          <span className="text-[11px] font-medium text-muted-foreground sm:mr-1">
            Durasi cepat:
          </span>
          <div className="grid w-full grid-cols-4 gap-1.5 sm:flex sm:w-auto">
            {QUICK_DURATION_DAYS.map((days) => (
              <button
                key={days}
                type="button"
                disabled={!startDate}
                onClick={() => {
                  if (startDate) {
                    setValue("end_date", shiftDateOnly(startDate, days - 1), {
                      shouldValidate: true,
                    });
                  }
                }}
                className={cn(
                  "min-h-8 rounded-lg border py-1 text-xs font-semibold transition-colors disabled:opacity-40 sm:min-h-0 sm:px-2.5 sm:text-[11px]",
                  totalDays === days
                    ? "border-primary bg-primary/10 text-primary"
                    : "border-border bg-muted/30 text-muted-foreground hover:border-primary/40 hover:text-foreground"
                )}
              >
                {days} Hari
              </button>
            ))}
          </div>
        </div>
      </SectionCard>

      {renderAvailableBanner(
        availability,
        selectedIds,
        startDate,
        dateRangeLabel,
        onToggleVehicleFromPreview
      )}

      <SectionCard title="Waktu, Tujuan & Penjemputan" icon={MapPin}>
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
          <FormTimePicker<BookingFormValues>
            name="departure_time"
            label="Jam Berangkat"
            placeholder="Pilih jam"
            clearable={false}
            required
          />
          <FormInput<BookingFormValues>
            name="destination"
            label="Tujuan / Rute"
            placeholder="Contoh: Bandung - Lembang"
            maxLength={150}
            containerClassName="sm:col-span-2"
            required
          />
        </div>

        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
          <FormInput<BookingFormValues>
            name="pickup_point"
            label="Titik Jemput"
            placeholder="Contoh: Depan Balai Kota"
            maxLength={150}
            containerClassName="sm:col-span-2"
            required
          />
          <FormInput<BookingFormValues>
            name="passenger_count"
            label="Penumpang (Opsional)"
            placeholder="Contoh: 45"
            inputMode="numeric"
          />
        </div>
      </SectionCard>
    </div>
  );
}
