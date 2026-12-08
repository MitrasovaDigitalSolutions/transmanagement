"use client";

import { CalendarCheck2, Check } from "lucide-react";
import { useFormContext, useWatch } from "react-hook-form";
import { FormNominalInput } from "@/components/forms/form-nominal-input";
import { FormTextarea } from "@/components/forms/form-textarea";
import { StatusBadge } from "@/components/ui/status-badge";
import type { BookingFormValues } from "@/features/schedules/schemas/booking.schemas";
import {
  computeBookingPricing,
  countBookingDays,
  parseRupiahInput,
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
  const totalPriceRaw = useWatch({ control, name: "total_price" });
  const dpAmountRaw = useWatch({ control, name: "dp_amount" });
  const startDate = useWatch({ control, name: "start_date" });
  const endDate = useWatch({ control, name: "end_date" });
  const vehicles = useWatch({ control, name: "vehicles" });
  const selectedFacilityIds = useWatch({ control, name: "facility_ids" });

  const totalPrice = parseRupiahInput(totalPriceRaw);
  const dpAmount = parseRupiahInput(dpAmountRaw);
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
    <div className="space-y-2.5 rounded-xl border border-border/80 bg-muted/20 p-3">
      {facilities.length > 0 ? (
        <div className="space-y-1.5 pb-1">
          <p className="text-xs font-bold tracking-wide text-foreground uppercase">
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
                      : "border-border bg-card text-muted-foreground hover:border-primary/40 hover:text-foreground"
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

      <p className="text-xs font-bold tracking-wide text-foreground uppercase">
        Pembayaran & Catatan
      </p>

      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        <FormNominalInput<BookingFormValues>
          name="total_price"
          label="Total Harga (Opsional)"
          placeholder="0"
        />
        <FormNominalInput<BookingFormValues>
          name="dp_amount"
          label="DP / Uang Muka (Opsional)"
          placeholder="0"
        />
      </div>

      <div className="space-y-2 rounded-xl border border-border bg-card p-2.5 text-xs">
        {hasPricing ? (
          <>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-muted-foreground">Status Pembayaran</span>
              <StatusBadge status={paymentStatus} />
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-muted-foreground">Sisa Pembayaran</span>
              <span className="font-bold text-foreground">
                {formatRupiah(remainingAmount)}
              </span>
            </div>
          </>
        ) : null}
        <div
          className={
            hasPricing
              ? "flex items-center gap-1.5 border-t border-border pt-2 text-[11px] text-muted-foreground"
              : "flex items-center gap-1.5 text-[11px] text-muted-foreground"
          }
        >
          <CalendarCheck2 className="size-3.5 shrink-0 text-primary" />
          <span>
            {busCount} armada × {dayCount} hari ={" "}
            <strong className="text-foreground">{totalSchedules} jadwal</strong>{" "}
            akan terkunci di kalender.
          </span>
        </div>
      </div>

      <FormTextarea<BookingFormValues>
        name="notes"
        label="Catatan (Opsional)"
        placeholder="Catatan perjalanan, titik jemput, atau permintaan khusus..."
        rows={2}
      />
    </div>
  );
}
