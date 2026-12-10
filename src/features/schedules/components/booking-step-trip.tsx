"use client";

import { Bus, CalendarDays, Check, MapPin } from "lucide-react";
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

function renderAvailablePreview(
  availability: VehicleRangeAvailability[],
  selectedIds: Set<string>,
  startDate: string,
  dateRangeLabel: string,
  onToggle: (id: string) => void
): React.JSX.Element {
  const availableList = availability.filter((item) => item.available);
  return (
    <SectionCard
      variant="highlight"
      title="Cek Bus Kosong"
      subtitle={
        startDate
          ? `${availableList.length} dari ${availability.length} armada tersedia pada ${dateRangeLabel}`
          : "Pilih tanggal untuk melihat unit yang kosong"
      }
      icon={Bus}
      action={
        <StatusChip
          status={availableList.length > 0 ? "ready" : "warning"}
          label={availableList.length > 0 ? `${availableList.length} Tersedia` : "Penuh"}
        />
      }
    >
      {availableList.length > 0 ? (
        <div className="flex flex-wrap gap-1.5">
          {availableList.map(({ vehicle }) => {
            const isChosen = selectedIds.has(String(vehicle.id));
            return (
              <button
                key={vehicle.id}
                type="button"
                onClick={() => { onToggle(String(vehicle.id)); }}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-[11px] font-semibold transition-colors",
                  isChosen
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-card text-foreground hover:border-primary/40"
                )}
              >
                {isChosen ? <Check className="size-3" /> : null}
                <span>{vehicle.name}</span>
                <span className={cn("text-[10px]", isChosen ? "text-primary-foreground/80" : "text-muted-foreground")}>
                  {vehicle.seat_capacity} seat
                </span>
              </button>
            );
          })}
        </div>
      ) : (
        <p className="text-xs text-muted-foreground">
          Semua armada aktif sudah terbooking di rentang tanggal ini. Coba geser tanggal untuk cek slot kosong.
        </p>
      )}
    </SectionCard>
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
  const selectedIds = new Set(selectedRows.map((row) => row.vehicle_id).filter(Boolean));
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
          <FormDatePicker<BookingFormValues> name="start_date" label="Tanggal Mulai" clearable={false} onValueChange={handleStartDateChange} required />
          <FormDatePicker<BookingFormValues> name="end_date" label="Tanggal Selesai" clearable={false} required />
        </div>

        <div className="flex flex-col gap-1.5 sm:flex-row sm:items-center">
          <span className="text-[11px] font-medium text-muted-foreground sm:mr-1">Durasi cepat:</span>
          <div className="grid w-full grid-cols-4 gap-1.5 sm:flex sm:w-auto">
            {QUICK_DURATION_DAYS.map((days) => (
              <button
                key={days}
                type="button"
                disabled={!startDate}
                onClick={() => {
                  if (startDate) setValue("end_date", shiftDateOnly(startDate, days - 1), { shouldValidate: true });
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

      {renderAvailablePreview(availability, selectedIds, startDate, dateRangeLabel, onToggleVehicleFromPreview)}

      <SectionCard title="Waktu, Tujuan & Penjemputan" icon={MapPin}>
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
          <FormTimePicker<BookingFormValues> name="departure_time" label="Jam Berangkat" placeholder="Pilih jam" clearable={false} required />
          <FormInput<BookingFormValues> name="destination" label="Tujuan / Rute" placeholder="Contoh: Bandung - Lembang" maxLength={150} containerClassName="sm:col-span-2" required />
        </div>

        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
          <FormInput<BookingFormValues> name="pickup_point" label="Titik Jemput" placeholder="Contoh: Depan Balai Kota" maxLength={150} containerClassName="sm:col-span-2" required />
          <FormInput<BookingFormValues> name="passenger_count" label="Penumpang (Opsional)" placeholder="Contoh: 45" inputMode="numeric" />
        </div>
      </SectionCard>
    </div>
  );
}
