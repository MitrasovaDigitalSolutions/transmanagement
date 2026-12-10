"use client";

import {
  Bus,
  CalendarDays,
  Pencil,
  Sparkles,
  Trash2,
  UserRound,
  Wallet,
} from "lucide-react";
import { StatusChip } from "@/components/domain/status-chip";
import { Button } from "@/components/ui/button";
import { MoneyText } from "@/components/ui/money-text";
import { SectionCard } from "@/components/ui/section-card";
import type { BookingFormValues } from "@/features/schedules/schemas/booking.schemas";
import {
  computeBookingPricing,
  countBookingDays,
  parseRupiahInput,
  sumVehicleDps,
  sumVehiclePrices,
} from "@/features/schedules/utils/booking-helpers";
import type { Crew, Facility, Vehicle } from "@/types/domain.types";
import { formatDateId } from "@/utils/date";

interface BookingStepReviewProps {
  values: BookingFormValues;
  vehicles: Vehicle[];
  crews: Crew[];
  facilities: Facility[];
  existingSettlement?: number;
  isEdit: boolean;
  canCancel: boolean;
  onJumpToStep: (stepIndex: number) => void;
  onRequestCancel?: () => void;
}

function renderEditStepButton(onClick: () => void): React.JSX.Element {
  return (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      onClick={onClick}
      className="h-7 gap-1 rounded-lg px-2 text-[11px] font-semibold text-primary hover:bg-primary/10"
    >
      <Pencil className="size-3" />
      <span>Ubah</span>
    </Button>
  );
}

function renderVehicleRow(
  row: BookingFormValues["vehicles"][number],
  idx: number,
  vehicleMap: Map<string, Vehicle>,
  crewMap: Map<string, Crew>
): React.JSX.Element {
  const v = vehicleMap.get(row.vehicle_id);
  const drv = row.driver_id ? crewMap.get(row.driver_id)?.name : null;
  const knd = row.kondektur_id ? crewMap.get(row.kondektur_id)?.name : null;
  const rowPrice = parseRupiahInput(row.price);
  const rowDp = parseRupiahInput(row.dp_amount);

  return (
    <div
      key={`${row.vehicle_id}-${idx}`}
      className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border/70 bg-muted/30 p-2.5"
    >
      <div className="min-w-0">
        <p className="font-bold text-foreground">
          {v ? v.name : `Armada #${idx + 1}`}
        </p>
        <p className="text-[11px] text-muted-foreground">
          Driver: {drv ?? "—"} · Kondektur: {knd ?? "—"}
        </p>
      </div>
      {rowPrice > 0 || rowDp > 0 ? (
        <div className="text-right">
          <MoneyText amount={rowPrice} className="block font-bold text-foreground" />
          <span className="text-[10px] text-muted-foreground">
            DP <MoneyText amount={rowDp} />
          </span>
        </div>
      ) : null}
    </div>
  );
}

function renderPricingCard(
  totalPrice: number,
  totalDp: number,
  settlementAmount: number,
  isEdit: boolean,
  onEditPricing: () => void
): React.JSX.Element | null {
  if (!isEdit && totalPrice <= 0 && totalDp <= 0 && settlementAmount <= 0) {
    return null;
  }
  const { remainingAmount, paymentStatus } = computeBookingPricing(
    totalPrice,
    totalDp,
    settlementAmount
  );
  return (
    <SectionCard
      title="Ringkasan Pembayaran"
      icon={Wallet}
      action={
        <div className="flex items-center gap-1.5">
          <StatusChip status={paymentStatus} />
          {isEdit ? renderEditStepButton(onEditPricing) : null}
        </div>
      }
    >
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        <div>
          <p className="text-[10px] text-muted-foreground">Total</p>
          <MoneyText amount={totalPrice} className="font-extrabold text-foreground" />
        </div>
        <div>
          <p className="text-[10px] text-muted-foreground">DP</p>
          <MoneyText amount={totalDp} className="font-extrabold text-emerald-700 dark:text-emerald-300" />
        </div>
        {settlementAmount > 0 ? (
          <div>
            <p className="text-[10px] text-muted-foreground">Pelunasan</p>
            <MoneyText amount={settlementAmount} className="font-extrabold text-primary" />
          </div>
        ) : null}
        <div>
          <p className="text-[10px] text-muted-foreground">Sisa</p>
          <MoneyText amount={remainingAmount} className="font-extrabold text-amber-700 dark:text-amber-300" />
        </div>
      </div>
    </SectionCard>
  );
}

export function BookingStepReview({
  values,
  vehicles,
  crews,
  facilities,
  existingSettlement = 0,
  isEdit,
  canCancel,
  onJumpToStep,
  onRequestCancel,
}: BookingStepReviewProps): React.JSX.Element {
  const vehicleMap = new Map(vehicles.map((v) => [String(v.id), v]));
  const crewMap = new Map(crews.map((c) => [String(c.id), c]));
  const selectedFacilities = facilities.filter((f) => values.facility_ids.includes(f.id));
  const validRows = values.vehicles.filter((r) => Boolean(r.vehicle_id));
  const dayCount = countBookingDays(values.start_date, values.end_date);
  const totalPrice = sumVehiclePrices(validRows);
  const totalDp = sumVehicleDps(validRows);
  const marketingName = crewMap.get(values.marketing_id)?.name ?? "—";
  const dateLabel =
    values.start_date === values.end_date
      ? formatDateId(values.start_date, "d MMMM yyyy")
      : `${formatDateId(values.start_date, "d MMM")} – ${formatDateId(values.end_date, "d MMM yyyy")}`;

  return (
    <div className="space-y-3 text-xs">
      <SectionCard title="Tanggal & Trip" icon={CalendarDays} action={renderEditStepButton(() => { onJumpToStep(0); })}>
        <p className="font-bold text-foreground">
          {dateLabel} ({dayCount} hari)
          {values.departure_time ? (
            <span className="ml-1.5 font-mono text-[11px] text-muted-foreground">
              · {values.departure_time} WIB
            </span>
          ) : null}
        </p>
        {values.destination ? (
          <p className="text-muted-foreground">Tujuan: <strong className="text-foreground">{values.destination}</strong></p>
        ) : null}
        {values.pickup_point ? (
          <p className="text-muted-foreground">Titik Jemput: <strong className="text-foreground">{values.pickup_point}</strong></p>
        ) : null}
        {values.passenger_count ? (
          <p className="text-muted-foreground">Penumpang: <strong className="text-foreground">{values.passenger_count} orang</strong></p>
        ) : null}
      </SectionCard>

      <SectionCard title={`Armada & Kru (${validRows.length} Unit)`} icon={Bus} action={renderEditStepButton(() => { onJumpToStep(1); })}>
        <div className="space-y-2">
          {validRows.map((row, idx) => renderVehicleRow(row, idx, vehicleMap, crewMap))}
        </div>
      </SectionCard>

      <SectionCard title="Pemesan & Info" icon={UserRound} action={renderEditStepButton(() => { onJumpToStep(2); })}>
        <p className="font-bold text-foreground">
          {values.customer_name || "—"}
          {values.customer_phone ? <span className="ml-1.5 font-normal text-muted-foreground">· {values.customer_phone}</span> : null}
        </p>
        <p className="text-[11px] text-muted-foreground">Marketing: <strong className="text-foreground">{marketingName}</strong></p>
        {values.customer_email || values.customer_address ? (
          <p className="text-[11px] text-muted-foreground">
            {[values.customer_email, values.customer_address].filter(Boolean).join(" · ")}
          </p>
        ) : null}
        {selectedFacilities.length > 0 ? (
          <div className="flex flex-wrap items-center gap-1 pt-0.5">
            <Sparkles className="size-3.5 text-primary" />
            {selectedFacilities.map((f) => (
              <span key={f.id} className="rounded-md border border-border bg-muted/40 px-1.5 py-0.5 text-[10px] font-semibold">
                {f.name}
              </span>
            ))}
          </div>
        ) : null}
        {values.notes ? <p className="whitespace-pre-line text-[11px] text-muted-foreground">{values.notes}</p> : null}
      </SectionCard>

      {renderPricingCard(
        totalPrice,
        totalDp,
        existingSettlement,
        isEdit,
        () => { onJumpToStep(1); }
      )}

      {isEdit && canCancel && onRequestCancel ? (
        <div className="flex justify-start pt-1">
          <Button type="button" variant="ghost" size="sm" onClick={onRequestCancel} className="h-8 gap-1.5 rounded-xl text-xs font-semibold text-destructive hover:bg-destructive/10 hover:text-destructive">
            <Trash2 className="size-3.5" />
            <span>Batalkan Booking Ini</span>
          </Button>
        </div>
      ) : null}
    </div>
  );
}
