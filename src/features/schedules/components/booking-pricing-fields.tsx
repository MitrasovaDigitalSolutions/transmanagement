"use client";

import { CalendarCheck2, Check, Wallet } from "lucide-react";
import { useFormContext, useWatch } from "react-hook-form";
import { FormTextarea } from "@/components/forms/form-textarea";
import { StatusBadge } from "@/components/ui/status-badge";
import type { BookingFormValues } from "@/features/schedules/schemas/booking.schemas";
import {
  computeBookingPricing,
  countBookingDays,
  sumVehicleDps,
  sumVehiclePrices,
} from "@/features/schedules/utils/booking-helpers";
import { cn } from "@/lib/utils";
import type { Facility } from "@/types/domain.types";
import { formatRupiah } from "@/utils/format";

interface BookingPricingFieldsProps {
  facilities: Facility[];
}

export function BookingPricingFields({
  facilities,
}: BookingPricingFieldsProps): React.JSX.Element {
  const { control, setValue } = useFormContext<BookingFormValues>();
  const startDate = useWatch({ control, name: "start_date" });
  const endDate = useWatch({ control, name: "end_date" });
  const vehicles = useWatch({ control, name: "vehicles" });
  const selectedFacilityIds = useWatch({ control, name: "facility_ids" });

  const totalPrice = sumVehiclePrices(vehicles);
  const dpAmount = sumVehicleDps(vehicles);
  const { remainingAmount, paymentStatus } = computeBookingPricing(
    totalPrice,
    dpAmount
  );

  const dayCount = countBookingDays(startDate, endDate);
  const busCount = vehicles.length;
  const totalSchedules = busCount * dayCount;
  const hasPricing = totalPrice > 0 || dpAmount > 0;

  const toggleFacility = (id: number): void => {
    const exists = selectedFacilityIds.includes(id);
    const next = exists
      ? selectedFacilityIds.filter((item) => item !== id)
      : [...selectedFacilityIds, id];
    setValue("facility_ids", next, { shouldValidate: true });
  };

  return (
    <section className="space-y-3 rounded-2xl border border-border bg-card p-3.5 shadow-2xs">
      <div className="flex items-center gap-2">
        <span className="flex size-6 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-[11px] font-extrabold text-primary">
          4
        </span>
        <div>
          <h3 className="flex items-center gap-1.5 text-xs font-extrabold text-foreground">
            <Wallet className="size-3.5 text-primary" />
            <span>Pembayaran, Fasilitas & Catatan</span>
          </h3>
          <p className="text-[11px] text-muted-foreground">
            Semua kolom di bagian ini opsional, bisa dilengkapi nanti.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        <div className="space-y-1.5">
          <span className="block text-xs font-semibold text-foreground/90">
            Total Harga ({busCount} Bus)
          </span>
          <div className="flex h-10 items-center justify-between rounded-xl border border-border bg-muted/40 px-3 font-mono text-xs font-extrabold text-foreground sm:h-9">
            <span>{formatRupiah(totalPrice)}</span>
          </div>
        </div>
        <div className="space-y-1.5">
          <span className="block text-xs font-semibold text-foreground/90">
            Total DP ({busCount} Bus)
          </span>
          <div className="flex h-10 items-center justify-between rounded-xl border border-border bg-muted/40 px-3 font-mono text-xs font-extrabold text-foreground sm:h-9">
            <span>{formatRupiah(dpAmount)}</span>
          </div>
        </div>
      </div>

      {facilities.length > 0 ? (
        <div className="space-y-1.5">
          <p className="text-xs font-semibold text-foreground/90">
            Fasilitas Tambahan (Opsional)
          </p>
          <div className="flex flex-wrap gap-1.5">
            {facilities.map((facility) => {
              const active = selectedFacilityIds.includes(facility.id);
              return (
                <button
                  key={facility.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => {
                    toggleFacility(facility.id);
                  }}
                  className={cn(
                    "inline-flex min-h-8 items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold transition-colors sm:min-h-0",
                    active
                      ? "border-primary bg-primary/10 text-primary"
                      : "border-border bg-muted/30 text-muted-foreground hover:border-primary/40 hover:text-foreground"
                  )}
                >
                  {active ? <Check className="size-3" /> : null}
                  <span>{facility.name}</span>
                </button>
              );
            })}
          </div>
        </div>
      ) : null}

      <FormTextarea<BookingFormValues>
        name="notes"
        label="Catatan (Opsional)"
        placeholder="Catatan perjalanan, permintaan khusus, atau info tambahan..."
        rows={2}
      />

      <div className="space-y-1.5 rounded-xl border border-primary/20 bg-primary/5 p-3 text-xs">
        {hasPricing ? (
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-primary/15 pb-2">
            <div>
              <p className="text-[11px] text-muted-foreground">
                Sisa Pembayaran
              </p>
              <p className="font-mono text-sm font-extrabold text-foreground">
                {formatRupiah(remainingAmount)}
              </p>
            </div>
            <StatusBadge status={paymentStatus} />
          </div>
        ) : null}
        <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
          <CalendarCheck2 className="size-3.5 shrink-0 text-primary" />
          <span>
            Ringkasan: <strong className="text-foreground">{busCount} bus</strong>{" "}
            × <strong className="text-foreground">{dayCount} hari</strong> ={" "}
            <strong className="text-foreground">{totalSchedules} jadwal</strong>{" "}
            akan terkunci di kalender.
          </span>
        </div>
      </div>
    </section>
  );
}
