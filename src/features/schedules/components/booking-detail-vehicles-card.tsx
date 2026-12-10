"use client";

import { Bus, FileDown } from "lucide-react";
import { StatusChip } from "@/components/domain/status-chip";
import { MoneyText } from "@/components/ui/money-text";
import { SectionCard } from "@/components/ui/section-card";
import { cn } from "@/lib/utils";
import type { Booking } from "@/types/domain.types";
import { toDateOnly } from "@/utils/date";

interface BookingDetailVehiclesCardProps {
  booking: Booking;
  highlightVehicleId?: number | null;
}

export function BookingDetailVehiclesCard({
  booking,
  highlightVehicleId,
}: BookingDetailVehiclesCardProps): React.JSX.Element {
  const start = toDateOnly(booking.start_date);
  const isConfirmed = booking.status === "confirmed";

  return (
    <SectionCard
      title="Armada & Kru"
      subtitle={`${booking.vehicles.length} unit ditugaskan`}
      icon={Bus}
    >
      <div className="space-y-2">
        {booking.vehicles.map((bv) => {
          const isHighlighted = highlightVehicleId === bv.vehicle.id;
          const missingDriver = isConfirmed && !bv.driver;
          const hasPricing =
            (bv.price ?? 0) > 0 ||
            (bv.dp_amount ?? 0) > 0 ||
            (bv.settlement_amount ?? 0) > 0;

          return (
            <div
              key={bv.id}
              className={cn(
                "space-y-2 rounded-xl border p-3 transition-colors",
                isHighlighted
                  ? "border-primary/40 bg-primary/5"
                  : "border-border bg-muted/20"
              )}
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="min-w-0 space-y-0.5">
                  <p className="flex items-center gap-1.5 text-xs font-extrabold text-foreground">
                    <Bus className="size-3.5 shrink-0 text-primary" />
                    <span className="truncate">{bv.vehicle.name}</span>
                  </p>
                  {bv.vehicle.plate_number ? (
                    <p className="text-[11px] text-muted-foreground">
                      {bv.vehicle.plate_number}
                    </p>
                  ) : null}
                </div>
                {isConfirmed ? (
                  <a
                    href={`/api/bookings/${booking.id}/spj/${bv.vehicle.id}/pdf?date=${start}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-7 shrink-0 items-center gap-1 rounded-lg border border-border bg-card px-2.5 text-[11px] font-semibold text-foreground transition-colors hover:bg-muted"
                  >
                    <FileDown className="size-3 text-primary" />
                    <span>SPJ PDF</span>
                  </a>
                ) : null}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/60 pt-2 text-[11px]">
                <div className="space-y-0.5 text-muted-foreground">
                  <p>
                    Driver:{" "}
                    <strong className="text-foreground">
                      {bv.driver?.name ?? "Belum dipilih"}
                    </strong>
                  </p>
                  <p>
                    Kondektur:{" "}
                    <strong className="text-foreground">
                      {bv.kondektur?.name ?? "—"}
                    </strong>
                  </p>
                </div>
                {hasPricing ? (
                  <div className="text-right">
                    <MoneyText
                      amount={bv.price ?? 0}
                      className="block text-xs font-bold text-foreground"
                    />
                    <span className="block text-[10px] text-muted-foreground">
                      DP <MoneyText amount={bv.dp_amount ?? 0} />
                      {bv.settlement_amount && bv.settlement_amount > 0 ? (
                        <>
                          {" "}· Lunas <MoneyText amount={bv.settlement_amount} />
                        </>
                      ) : null}
                    </span>
                  </div>
                ) : null}
              </div>

              {missingDriver ? (
                <StatusChip status="warning" label="Driver belum ditugaskan" />
              ) : null}
            </div>
          );
        })}
      </div>
    </SectionCard>
  );
}
