"use client";

import { CalendarDays, CircleDollarSign } from "lucide-react";
import { KpiMetricCard } from "@/components/ui/kpi-metric-card";
import { ProgressMeter } from "@/components/ui/progress-meter";
import { ResponsiveSheet } from "@/components/ui/responsive-sheet";
import { SectionCard } from "@/components/ui/section-card";
import { ReportBookingList } from "@/features/reports/components/report-booking-list";
import {
  computeCollectionPct,
  formatReportMoney,
  formatReportNumber,
} from "@/features/reports/utils/report-format";
import type {
  MarketingReportRow,
  ReportKind,
  VehicleReportRow,
} from "@/types/reports.types";

interface ReportRowDetailSheetProps {
  kind: ReportKind;
  row: VehicleReportRow | MarketingReportRow | null;
  includeBookings: boolean;
  onClose: () => void;
}

function renderPaymentSection(params: {
  gross: number;
  dp: number;
  settlement: number;
  paid: number;
  outstanding: number;
}): React.JSX.Element {
  const collectionPct = computeCollectionPct(params.paid, params.gross);
  const outstandingClass =
    params.outstanding > 0
      ? "mt-0.5 truncate text-xs font-bold tabular-nums text-amber-600 dark:text-amber-400"
      : "mt-0.5 truncate text-xs font-bold tabular-nums text-emerald-600 dark:text-emerald-400";

  return (
    <SectionCard title="Ringkasan Pembayaran" icon={CircleDollarSign}>
      <ProgressMeter
        value={collectionPct}
        label="Rasio Pelunasan"
        valueLabel={`${collectionPct}% tertagih`}
        tone="emerald"
        size="sm"
      />
      <div className="grid grid-cols-2 gap-2 pt-1 sm:grid-cols-4">
        <div className="rounded-xl border border-border bg-muted/25 px-2.5 py-2">
          <p className="text-[10px] text-muted-foreground">Nilai Booking</p>
          <p className="mt-0.5 truncate text-xs font-bold tabular-nums text-foreground">
            {formatReportMoney(params.gross)}
          </p>
        </div>
        <div className="rounded-xl border border-border bg-muted/25 px-2.5 py-2">
          <p className="text-[10px] text-muted-foreground">Total DP</p>
          <p className="mt-0.5 truncate text-xs font-bold tabular-nums text-foreground">
            {formatReportMoney(params.dp)}
          </p>
        </div>
        <div className="rounded-xl border border-border bg-muted/25 px-2.5 py-2">
          <p className="text-[10px] text-muted-foreground">Pelunasan</p>
          <p className="mt-0.5 truncate text-xs font-bold tabular-nums text-emerald-600 dark:text-emerald-400">
            {formatReportMoney(params.settlement)}
          </p>
        </div>
        <div className="rounded-xl border border-border bg-muted/25 px-2.5 py-2">
          <p className="text-[10px] text-muted-foreground">Sisa Tagihan</p>
          <p className={outstandingClass}>{formatReportMoney(params.outstanding)}</p>
        </div>
      </div>
    </SectionCard>
  );
}

function renderVehicleDetails(
  row: VehicleReportRow,
  includeBookings: boolean
): React.JSX.Element {
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        <KpiMetricCard
          compact
          label="Booking"
          value={formatReportNumber(row.bookings)}
          subtext={`${formatReportNumber(row.cancelled)} batal`}
        />
        <KpiMetricCard
          compact
          label="Hari Terpakai"
          value={`${formatReportNumber(row.booked_days)} hari`}
        />
        <KpiMetricCard
          compact
          label="Utilisasi"
          value={`${row.utilization_pct.toFixed(1)}%`}
          tone="primary"
        />
        <KpiMetricCard
          compact
          label="Kru (Drv / Knd)"
          value={`${formatReportNumber(row.driver_days)} / ${formatReportNumber(row.kondektur_days)}`}
          subtext="hari tugas"
        />
      </div>

      {renderPaymentSection({
        gross: row.gross_booking_value,
        dp: row.dp_amount,
        settlement: row.settlement_amount,
        paid: row.paid_amount,
        outstanding: row.outstanding,
      })}

      <SectionCard
        title={`Booking Terkait (${row.bookings_detail?.length ?? 0})`}
        icon={CalendarDays}
      >
        <ReportBookingList
          kind="vehicles"
          includeBookings={includeBookings}
          vehicleBookings={row.bookings_detail}
        />
      </SectionCard>
    </div>
  );
}

function renderMarketingDetails(
  row: MarketingReportRow,
  includeBookings: boolean
): React.JSX.Element {
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        <KpiMetricCard
          compact
          label="Booking"
          value={formatReportNumber(row.bookings)}
          subtext={`${formatReportNumber(row.cancelled)} batal`}
        />
        <KpiMetricCard
          compact
          label="Penumpang"
          value={formatReportNumber(row.passengers)}
          tone="blue"
        />
        <KpiMetricCard
          compact
          label="Customer Unik"
          value={formatReportNumber(row.unique_customers)}
          tone="primary"
        />
        <KpiMetricCard
          compact
          label="Rata-rata / Trip"
          value={formatReportMoney(row.average_booking_value)}
        />
      </div>

      {renderPaymentSection({
        gross: row.gross_booking_value,
        dp: row.dp_amount,
        settlement: row.settlement_amount,
        paid: row.paid_amount,
        outstanding: row.outstanding,
      })}

      <SectionCard
        title={`Booking Terkait (${row.bookings_detail?.length ?? 0})`}
        icon={CalendarDays}
      >
        <ReportBookingList
          kind="marketing"
          includeBookings={includeBookings}
          marketingBookings={row.bookings_detail}
        />
      </SectionCard>
    </div>
  );
}

function renderSheetContent(
  row: VehicleReportRow | MarketingReportRow | null,
  isVehicle: boolean,
  includeBookings: boolean
): React.JSX.Element | null {
  if (!row) return null;
  if (isVehicle) {
    return renderVehicleDetails(row as VehicleReportRow, includeBookings);
  }
  return renderMarketingDetails(row as MarketingReportRow, includeBookings);
}

/** Responsive drawer/dialog showing vehicle or marketing KPIs, payment collection ratio, and trip list. */
export function ReportRowDetailSheet({
  kind,
  row,
  includeBookings,
  onClose,
}: ReportRowDetailSheetProps): React.JSX.Element {
  const isVehicle = kind === "vehicles";
  let title = "Detail Laporan";
  let description = "Performa dan rincian booking pada periode terpilih.";

  if (row) {
    if (isVehicle) {
      const vRow = row as VehicleReportRow;
      title = vRow.vehicle.name;
      description = `${vRow.vehicle.code} · ${vRow.vehicle.plate_number} · ${vRow.vehicle.vehicle_type.name ?? "Tipe armada"}`;
    } else {
      const mRow = row as MarketingReportRow;
      title = mRow.marketing.name ?? "Marketing tidak diketahui";
      description = `${formatReportNumber(mRow.unique_customers)} customer unik · ${formatReportNumber(mRow.passengers)} penumpang`;
    }
  }

  return (
    <ResponsiveSheet
      open={Boolean(row)}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
      title={title}
      description={description}
      size="xl"
    >
      {renderSheetContent(row, isVehicle, includeBookings)}
    </ResponsiveSheet>
  );
}
