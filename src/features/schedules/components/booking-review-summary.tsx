"use client";

import {
  ArrowLeft,
  Bus,
  CalendarDays,
  CheckCircle2,
  Loader2,
  MapPin,
  Sparkles,
  UserRound,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui/status-badge";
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
import { formatRupiah } from "@/utils/format";

interface BookingReviewSummaryProps {
  values: BookingFormValues;
  isEdit: boolean;
  isSaving: boolean;
  vehicles: Vehicle[];
  crews: Crew[];
  facilities: Facility[];
  onBack: () => void;
  onConfirm: () => void;
}

interface ReviewVehicleRowProps {
  row: BookingFormValues["vehicles"][number];
  idx: number;
  vehicleMap: Map<string, Vehicle>;
  crewMap: Map<string, Crew>;
}

function renderReviewVehicleRow({
  row,
  idx,
  vehicleMap,
  crewMap,
}: ReviewVehicleRowProps): React.JSX.Element {
  const v = vehicleMap.get(row.vehicle_id);
  const drv = row.driver_id ? crewMap.get(row.driver_id)?.name : null;
  const knd = row.kondektur_id ? crewMap.get(row.kondektur_id)?.name : null;
  const rowPrice = parseRupiahInput(row.price);
  const rowDp = parseRupiahInput(row.dp_amount);
  return (
    <div key={`${row.vehicle_id}-${idx}`} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border/70 bg-muted/30 p-2">
      <div className="min-w-0">
        <p className="font-bold text-foreground">
          {v ? `${v.code} · ${v.name}` : `Armada #${idx + 1}`}
        </p>
        <p className="text-[11px] text-muted-foreground">
          Driver: {drv ?? "—"} · Kondektur: {knd ?? "—"}
        </p>
      </div>
      {rowPrice > 0 || rowDp > 0 ? (
        <div className="text-right font-mono text-[11px]">
          <p className="font-bold text-foreground">{formatRupiah(rowPrice)}</p>
          <p className="text-muted-foreground">DP {formatRupiah(rowDp)}</p>
        </div>
      ) : null}
    </div>
  );
}

export function BookingReviewSummary({
  values,
  isEdit,
  isSaving,
  vehicles,
  crews,
  facilities,
  onBack,
  onConfirm,
}: BookingReviewSummaryProps): React.JSX.Element {
  const vehicleMap = new Map(vehicles.map((v) => [String(v.id), v]));
  const crewMap = new Map(crews.map((c) => [String(c.id), c]));
  const selectedFacilities = facilities.filter((f) => values.facility_ids.includes(f.id));
  const dayCount = countBookingDays(values.start_date, values.end_date);
  const totalPrice = sumVehiclePrices(values.vehicles);
  const totalDp = sumVehicleDps(values.vehicles);
  const { remainingAmount, paymentStatus } = computeBookingPricing(totalPrice, totalDp);
  const hasPricing = totalPrice > 0 || totalDp > 0;
  const marketingName = crewMap.get(values.marketing_id)?.name ?? "—";
  const dateLabel =
    values.start_date === values.end_date
      ? formatDateId(values.start_date, "d MMMM yyyy")
      : `${formatDateId(values.start_date, "d MMM")} – ${formatDateId(values.end_date, "d MMM yyyy")}`;

  return (
    <div className="space-y-3 pt-1 text-xs">
      <div className="rounded-xl border border-primary/25 bg-primary/5 p-3">
        <p className="font-bold text-foreground">Periksa kembali detail booking sebelum disimpan</p>
        <p className="mt-0.5 text-[11px] text-muted-foreground">
          Pastikan tanggal, armada, harga/DP, dan data customer sudah sesuai.
        </p>
      </div>

      <div className="space-y-1.5 rounded-xl border border-border bg-card p-3">
        <p className="flex items-center gap-1.5 font-bold text-foreground">
          <CalendarDays className="size-3.5 text-primary" />
          <span>{dateLabel} ({dayCount} hari)</span>
          {values.departure_time ? <span className="font-mono text-[11px] text-muted-foreground">· {values.departure_time} WIB</span> : null}
        </p>
        {values.destination ? (
          <p className="flex items-center gap-1.5 text-muted-foreground">
            <MapPin className="size-3.5 text-primary" />
            <span>Tujuan: <strong className="text-foreground">{values.destination}</strong></span>
          </p>
        ) : null}
        {values.pickup_point ? <p className="text-muted-foreground">Titik Jemput: <strong className="text-foreground">{values.pickup_point}</strong></p> : null}
        {values.passenger_count ? <p className="text-muted-foreground">Penumpang: <strong className="text-foreground">{values.passenger_count} orang</strong></p> : null}
      </div>

      <div className="space-y-1.5 rounded-xl border border-border bg-card p-3">
        <p className="flex items-center gap-1.5 font-bold text-foreground">
          <UserRound className="size-3.5 text-primary" />
          <span>{values.customer_name}</span>
          {values.customer_phone ? <span className="font-normal text-muted-foreground">· {values.customer_phone}</span> : null}
        </p>
        <p className="text-[11px] text-muted-foreground">Marketing: <strong className="text-foreground">{marketingName}</strong></p>
        {values.customer_address ? <p className="text-[11px] text-muted-foreground">{values.customer_address}</p> : null}
      </div>

      <div className="space-y-2 rounded-xl border border-border bg-card p-3">
        <p className="flex items-center gap-1.5 font-bold text-foreground">
          <Bus className="size-3.5 text-primary" />
          <span>Armada ({values.vehicles.length} Unit)</span>
        </p>
        {values.vehicles.map((row, idx) => renderReviewVehicleRow({ row, idx, vehicleMap, crewMap }))}
      </div>

      {selectedFacilities.length > 0 || values.notes ? (
        <div className="space-y-1.5 rounded-xl border border-border bg-card p-3">
          {selectedFacilities.length > 0 ? (
            <div className="flex flex-wrap items-center gap-1">
              <Sparkles className="size-3.5 text-primary" />
              {selectedFacilities.map((f) => (
                <span key={f.id} className="rounded-md border border-border bg-muted/40 px-1.5 py-0.5 text-[10px] font-semibold">{f.name}</span>
              ))}
            </div>
          ) : null}
          {values.notes ? <p className="whitespace-pre-line text-[11px] text-muted-foreground">{values.notes}</p> : null}
        </div>
      ) : null}

      {hasPricing ? (
        <div className="space-y-2 rounded-xl border border-primary/20 bg-primary/5 p-3">
          <div className="flex items-center justify-between">
            <span className="font-semibold text-foreground">Ringkasan Pembayaran</span>
            <StatusBadge status={paymentStatus} />
          </div>
          <div className="grid grid-cols-3 gap-2 font-mono">
            <div><p className="font-sans text-[10px] text-muted-foreground">Total</p><p className="font-extrabold text-foreground">{formatRupiah(totalPrice)}</p></div>
            <div><p className="font-sans text-[10px] text-muted-foreground">DP</p><p className="font-extrabold text-foreground">{formatRupiah(totalDp)}</p></div>
            <div><p className="font-sans text-[10px] text-muted-foreground">Sisa</p><p className="font-extrabold text-foreground">{formatRupiah(remainingAmount)}</p></div>
          </div>
        </div>
      ) : null}

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3">
        <Button type="button" variant="outline" size="sm" disabled={isSaving} onClick={onBack} className="h-10 gap-1.5 rounded-xl px-4 text-xs font-semibold sm:h-9">
          <ArrowLeft className="size-3.5" />
          <span>Kembali Edit</span>
        </Button>
        <Button type="button" size="sm" disabled={isSaving} onClick={onConfirm} className="h-10 flex-1 gap-1.5 rounded-xl px-5 text-xs font-semibold sm:h-9 sm:flex-none">
          {isSaving ? <><Loader2 className="size-3.5 animate-spin" /><span>Menyimpan...</span></> : <><CheckCircle2 className="size-3.5" /><span>{isEdit ? "Konfirmasi Perubahan" : "Konfirmasi & Simpan Booking"}</span></>}
        </Button>
      </div>
    </div>
  );
}
