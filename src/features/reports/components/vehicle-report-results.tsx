"use client";

import {
  BookOpenCheck,
  CheckCircle2,
  CircleDollarSign,
  Wallet,
} from "lucide-react";
import { useState } from "react";
import { DataTable, type DataTableColumnDef } from "@/components/ui/data-table";
import { KpiMetricCard } from "@/components/ui/kpi-metric-card";
import { ProgressMeter } from "@/components/ui/progress-meter";
import { ReportPerformanceChart } from "@/features/reports/components/report-performance-chart";
import { ReportRowDetailSheet } from "@/features/reports/components/report-row-detail-sheet";
import { VehicleReportMobileList } from "@/features/reports/components/vehicle-report-mobile-list";
import {
  computeCollectionPct,
  formatReportMoney,
  formatReportNumber,
} from "@/features/reports/utils/report-format";
import type { VehicleReport, VehicleReportRow } from "@/types/reports.types";
import { formatCompactRupiah } from "@/utils/format";

function renderRemainingCell(outstanding: number, gross: number): React.JSX.Element {
  if (outstanding > 0) {
    return (
      <span
        title={formatReportMoney(outstanding)}
        className="font-semibold text-amber-600 dark:text-amber-400"
      >
        {formatCompactRupiah(outstanding)}
      </span>
    );
  }
  if (gross > 0) {
    return (
      <span className="inline-flex rounded-full bg-emerald-500/12 px-2 py-0.5 text-[10px] font-bold text-emerald-700 dark:text-emerald-300">
        Lunas
      </span>
    );
  }
  return <span className="text-muted-foreground">—</span>;
}

const columns: DataTableColumnDef<VehicleReportRow>[] = [
  {
    id: "vehicle",
    accessorFn: (row) => row.vehicle.name,
    header: "Armada",
    cell: ({ row }) => (
      <div className="min-w-36 max-w-52">
        <p className="truncate font-semibold text-foreground">{row.original.vehicle.name}</p>
        <p className="mt-0.5 truncate text-[11px] text-muted-foreground">
          {row.original.vehicle.code} · {row.original.vehicle.plate_number} ·{" "}
          {row.original.vehicle.vehicle_type.name ?? "—"}
        </p>
      </div>
    ),
  },
  {
    accessorKey: "bookings",
    header: "Trip",
    meta: { cellClassName: "tabular-nums whitespace-nowrap" },
    cell: ({ row }) => (
      <div className="space-y-0.5">
        <p className="font-semibold text-foreground">
          {formatReportNumber(row.original.bookings)}{" "}
          <span className="text-[11px] font-normal text-muted-foreground">
            ({formatReportNumber(row.original.booked_days)}h)
          </span>
        </p>
        {row.original.cancelled > 0 ? (
          <span className="inline-flex rounded-full bg-rose-500/12 px-1.5 py-0.5 text-[10px] font-bold text-rose-600 dark:text-rose-400">
            {formatReportNumber(row.original.cancelled)} batal
          </span>
        ) : null}
      </div>
    ),
  },
  {
    accessorKey: "utilization_pct",
    header: "Utilisasi",
    meta: { cellClassName: "min-w-20" },
    cell: ({ row }) => (
      <div className="w-20 space-y-1">
        <span className="text-xs font-bold tabular-nums text-foreground">
          {row.original.utilization_pct.toFixed(1)}%
        </span>
        <ProgressMeter value={row.original.utilization_pct} tone="auto" size="xs" />
      </div>
    ),
  },
  {
    accessorKey: "gross_booking_value",
    header: "Nilai & Masuk",
    meta: { cellClassName: "whitespace-nowrap tabular-nums" },
    cell: ({ row }) => (
      <div>
        <p
          title={formatReportMoney(row.original.gross_booking_value)}
          className="font-semibold text-foreground"
        >
          {formatCompactRupiah(row.original.gross_booking_value)}
        </p>
        <p
          title={formatReportMoney(row.original.paid_amount)}
          className="text-[11px] text-emerald-600 dark:text-emerald-400"
        >
          +{formatCompactRupiah(row.original.paid_amount)}
        </p>
      </div>
    ),
  },
  {
    accessorKey: "outstanding",
    header: "Sisa",
    meta: { cellClassName: "whitespace-nowrap tabular-nums" },
    cell: ({ row }) =>
      renderRemainingCell(row.original.outstanding, row.original.gross_booking_value),
  },
];

/** Vehicle performance report view with 4-KPI strip and 4:3 desktop table/chart split. */
export function VehicleReportResults({
  report,
  includeBookings = true,
}: {
  report: VehicleReport;
  includeBookings?: boolean;
}): React.JSX.Element {
  const [selectedRow, setSelectedRow] = useState<VehicleReportRow | null>(null);
  const collectionPct = computeCollectionPct(
    report.totals.paid_amount,
    report.totals.gross_booking_value
  );

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
        <KpiMetricCard
          label="Total Booking"
          value={formatReportNumber(report.totals.bookings)}
          subtext={`${formatReportNumber(report.totals.vehicles)} unit · ${formatReportNumber(report.totals.cancelled)} batal`}
          icon={BookOpenCheck}
          tone="blue"
        />
        <KpiMetricCard
          label="Nilai Booking"
          value={formatCompactRupiah(report.totals.gross_booking_value)}
          titleValue={formatReportMoney(report.totals.gross_booking_value)}
          subtext={`DP ${formatCompactRupiah(report.totals.dp_amount)}`}
          icon={CircleDollarSign}
          tone="primary"
        />
        <KpiMetricCard
          label="Sudah Dibayar"
          value={formatCompactRupiah(report.totals.paid_amount)}
          titleValue={formatReportMoney(report.totals.paid_amount)}
          subtext={`${collectionPct}% tertagih`}
          icon={CheckCircle2}
          tone="emerald"
        />
        <KpiMetricCard
          label="Sisa Tagihan"
          value={formatCompactRupiah(report.totals.outstanding)}
          titleValue={formatReportMoney(report.totals.outstanding)}
          subtext={
            report.totals.outstanding > 0 ? "Menunggu pelunasan" : "Semua lunas"
          }
          icon={Wallet}
          tone={report.totals.outstanding > 0 ? "amber" : "emerald"}
        />
      </div>

      <div className="grid grid-cols-1 items-start gap-4 xl:grid-cols-6">
        <div className="min-w-0 xl:col-span-4">
          <div className="hidden md:block">
            <DataTable
              columns={columns}
              data={report.rows}
              getRowId={(row) => String(row.vehicle.id)}
              enableSearch
              searchPlaceholder="Cari nama, kode, atau nomor polisi..."
              onView={setSelectedRow}
              onRowClick={setSelectedRow}
              emptyTitle="Belum ada data armada"
              emptyDescription="Tidak ada armada yang cocok dengan filter periode ini."
            />
          </div>
          <VehicleReportMobileList rows={report.rows} onSelect={setSelectedRow} />
        </div>

        <div className="min-w-0 xl:col-span-2 xl:sticky xl:top-20">
          <ReportPerformanceChart
            kind="vehicles"
            vehicleRows={report.rows}
            onSelectVehicle={setSelectedRow}
          />
        </div>
      </div>

      <ReportRowDetailSheet
        kind="vehicles"
        row={selectedRow}
        includeBookings={includeBookings}
        onClose={() => {
          setSelectedRow(null);
        }}
      />
    </div>
  );
}
