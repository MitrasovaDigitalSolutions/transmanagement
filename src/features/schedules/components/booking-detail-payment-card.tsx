"use client";

import { Wallet } from "lucide-react";
import { StatusChip } from "@/components/domain/status-chip";
import { MoneyText } from "@/components/ui/money-text";
import { SectionCard } from "@/components/ui/section-card";
import type { Booking } from "@/types/domain.types";

interface BookingDetailPaymentCardProps {
  booking: Booking;
}

export function BookingDetailPaymentCard({
  booking,
}: BookingDetailPaymentCardProps): React.JSX.Element {
  const settlementAmount = booking.settlement_amount ?? 0;
  const paidAmount = booking.paid_amount ?? booking.dp_amount + settlementAmount;
  const hasPricing =
    booking.total_price > 0 || booking.dp_amount > 0 || settlementAmount > 0;
  const paidPct =
    booking.total_price > 0
      ? Math.min(100, Math.round((paidAmount / booking.total_price) * 100))
      : 0;

  return (
    <SectionCard
      title="Ringkasan Pembayaran"
      icon={Wallet}
      action={hasPricing ? <StatusChip status={booking.payment_status} /> : undefined}
    >
      {hasPricing ? (
        <>
          <div className="grid grid-cols-2 gap-2.5 rounded-xl border border-border/70 bg-muted/30 p-3">
            <div>
              <p className="text-[11px] text-muted-foreground">Total Tarif</p>
              <MoneyText
                amount={booking.total_price}
                className="text-xs font-extrabold text-foreground sm:text-sm"
              />
            </div>
            <div>
              <p className="text-[11px] text-muted-foreground">Sisa Tagihan</p>
              <MoneyText
                amount={booking.remaining_amount}
                className="text-xs font-extrabold text-amber-700 sm:text-sm dark:text-amber-300"
              />
            </div>
            <div>
              <p className="text-[11px] text-muted-foreground">DP Masuk</p>
              <MoneyText
                amount={booking.dp_amount}
                className="text-xs font-extrabold text-emerald-700 sm:text-sm dark:text-emerald-300"
              />
            </div>
            <div>
              <p className="text-[11px] text-muted-foreground">Pelunasan</p>
              <MoneyText
                amount={settlementAmount}
                mutedZero
                className="text-xs font-extrabold text-primary sm:text-sm"
              />
            </div>
          </div>

          <div className="space-y-1">
            <div className="flex items-center justify-between text-[11px] text-muted-foreground">
              <span>Progres Pembayaran</span>
              <span className="font-semibold text-foreground tabular-nums">
                {paidPct}%
              </span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
              <div
                className="h-full rounded-full bg-primary transition-all"
                style={{ width: `${paidPct}%` }}
              />
            </div>
          </div>
        </>
      ) : (
        <div className="flex items-center gap-2 rounded-xl border border-dashed border-border px-3 py-2.5 text-xs text-muted-foreground">
          <Wallet className="size-4 shrink-0" />
          <span>Tarif sewa belum diisi untuk booking ini.</span>
        </div>
      )}
    </SectionCard>
  );
}
