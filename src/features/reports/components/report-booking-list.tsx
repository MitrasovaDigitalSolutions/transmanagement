import { Bus, CalendarDays, MapPin, UserRound } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { StatusBadge } from "@/components/ui/status-badge";
import {
  formatReportDateRange,
  formatReportMoney,
  formatReportNumber,
} from "@/features/reports/utils/report-format";
import type {
  MarketingReportBooking,
  ReportKind,
  VehicleReportBooking,
} from "@/types/reports.types";

interface ReportBookingListProps {
  kind: ReportKind;
  includeBookings: boolean;
  vehicleBookings?: VehicleReportBooking[];
  marketingBookings?: MarketingReportBooking[];
}

function renderEmptyNote(text: string): React.JSX.Element {
  return (
    <p className="rounded-xl border border-dashed border-border px-3 py-5 text-center text-xs text-muted-foreground">
      {text}
    </p>
  );
}

function renderAmountGrid(amounts: {
  gross: number;
  dp: number;
  paid: number;
  remaining: number;
}): React.JSX.Element {
  return (
    <div className="grid grid-cols-2 gap-x-3 gap-y-1.5 rounded-xl bg-muted/35 px-3 py-2 text-[11px] tabular-nums sm:grid-cols-4">
      <div>
        <span className="block text-[10px] text-muted-foreground">Nilai</span>
        <span className="font-bold text-foreground">{formatReportMoney(amounts.gross)}</span>
      </div>
      <div>
        <span className="block text-[10px] text-muted-foreground">DP</span>
        <span className="font-semibold text-foreground">{formatReportMoney(amounts.dp)}</span>
      </div>
      <div>
        <span className="block text-[10px] text-muted-foreground">Dibayar</span>
        <span className="font-semibold text-emerald-600 dark:text-emerald-400">
          {formatReportMoney(amounts.paid)}
        </span>
      </div>
      <div>
        <span className="block text-[10px] text-muted-foreground">Sisa</span>
        <span
          className={
            amounts.remaining > 0
              ? "font-bold text-amber-600 dark:text-amber-400"
              : "font-semibold text-emerald-600 dark:text-emerald-400"
          }
        >
          {formatReportMoney(amounts.remaining)}
        </span>
      </div>
    </div>
  );
}

function renderVehicleBookingItem(booking: VehicleReportBooking): React.JSX.Element {
  return (
    <article key={booking.id} className="space-y-2 rounded-xl border border-border bg-card p-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="min-w-0">
          <span className="font-mono text-xs font-bold text-foreground">
            {booking.booking_code}
          </span>
          <span className="text-xs text-muted-foreground">
            {" "}
            · {booking.customer_name}
          </span>
        </div>
        <StatusBadge status={booking.status} />
      </div>

      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
        <span className="inline-flex items-center gap-1">
          <CalendarDays className="size-3.5 text-primary" />
          {formatReportDateRange(booking.start_date, booking.end_date)}
        </span>
        <span className="inline-flex items-center gap-1">
          <MapPin className="size-3.5 text-primary" />
          {booking.destination ?? "Tujuan belum diatur"}
        </span>
      </div>

      <p className="text-[11px] text-muted-foreground">
        Jemput: {booking.pickup_point ?? "—"} · Marketing:{" "}
        {booking.marketing.name ?? "—"}
      </p>

      {renderAmountGrid({
        gross: booking.price,
        dp: booking.dp_amount,
        paid: booking.paid_amount,
        remaining: booking.remaining_amount,
      })}
    </article>
  );
}

function renderMarketingBookingItem(booking: MarketingReportBooking): React.JSX.Element {
  const armadaNames = booking.vehicles
    .map((v) => v.name ?? v.code ?? "Armada")
    .filter(Boolean);

  return (
    <article key={booking.id} className="space-y-2 rounded-xl border border-border bg-card p-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="min-w-0">
          <span className="font-mono text-xs font-bold text-foreground">
            {booking.booking_code}
          </span>
          <span className="text-xs text-muted-foreground">
            {" "}
            · {booking.customer_name}
          </span>
        </div>
        <StatusBadge status={booking.status} />
      </div>

      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
        <span className="inline-flex items-center gap-1">
          <CalendarDays className="size-3.5 text-primary" />
          {formatReportDateRange(booking.start_date, booking.end_date)}
        </span>
        <span className="inline-flex items-center gap-1">
          <MapPin className="size-3.5 text-primary" />
          {booking.destination ?? "Tujuan belum diatur"}
        </span>
        <span className="inline-flex items-center gap-1">
          <UserRound className="size-3.5 text-primary" />
          {formatReportNumber(booking.passenger_count)} pax
        </span>
      </div>

      {armadaNames.length > 0 || booking.facilities.length > 0 ? (
        <div className="flex flex-wrap items-center gap-1">
          {armadaNames.map((name, idx) => (
            <Badge key={`${booking.id}-v-${idx}`} variant="secondary" className="gap-1 text-[10px]">
              <Bus className="size-2.5" />
              {name}
            </Badge>
          ))}
          {booking.facilities.map((facility) => (
            <Badge key={facility.id} variant="outline" className="text-[10px]">
              {facility.name}
            </Badge>
          ))}
        </div>
      ) : null}

      {renderAmountGrid({
        gross: booking.total_price,
        dp: booking.dp_amount,
        paid: booking.paid_amount,
        remaining: booking.remaining_amount,
      })}
    </article>
  );
}

/** Renders chronological booking breakdown cards inside ReportRowDetailSheet. */
export function ReportBookingList({
  kind,
  includeBookings,
  vehicleBookings,
  marketingBookings,
}: ReportBookingListProps): React.JSX.Element {
  if (!includeBookings) {
    return renderEmptyNote(
      "Aktifkan switch “Muat detail trip” di bar filter untuk melihat daftar booking."
    );
  }

  if (kind === "vehicles") {
    if (!vehicleBookings || vehicleBookings.length === 0) {
      return renderEmptyNote("Tidak ada detail booking armada pada periode ini.");
    }
    return <div className="space-y-2">{vehicleBookings.map(renderVehicleBookingItem)}</div>;
  }

  if (!marketingBookings || marketingBookings.length === 0) {
    return renderEmptyNote("Tidak ada detail booking marketing pada periode ini.");
  }
  return <div className="space-y-2">{marketingBookings.map(renderMarketingBookingItem)}</div>;
}
