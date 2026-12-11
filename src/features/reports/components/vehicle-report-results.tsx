"use client";

import { BarChart3, Bus } from "lucide-react";
import { EmptyState } from "@/components/feedback/empty-state";
import { ReportSummaryCard } from "@/features/reports/components/report-summary-card";
import { VehicleReportCard } from "@/features/reports/components/vehicle-report-card";
import { formatReportMoney, formatReportNumber } from "@/features/reports/utils/report-format";
import type { VehicleReport } from "@/types/reports.types";

interface VehicleReportResultsProps {
  report: VehicleReport;
}

export function VehicleReportResults({
  report,
}: VehicleReportResultsProps): React.JSX.Element {
  return (
    <>
      <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
        <ReportSummaryCard label="Armada" value={formatReportNumber(report.totals.vehicles)} icon={Bus} />
        <ReportSummaryCard label="Booking / batal" value={`${formatReportNumber(report.totals.bookings)} / ${formatReportNumber(report.totals.cancelled)}`} icon={BarChart3} />
        <ReportSummaryCard label="Nilai booking" value={formatReportMoney(report.totals.gross_booking_value)} icon={BarChart3} />
        <ReportSummaryCard label="Sisa pembayaran" value={formatReportMoney(report.totals.outstanding)} icon={BarChart3} />
      </div>
      {report.rows.length > 0 ? (
        <div className="grid gap-2 sm:grid-cols-2">
          {report.rows.map((row) => (
            <VehicleReportCard key={row.vehicle.id} row={row} />
          ))}
        </div>
      ) : (
        <EmptyState
          title="Belum ada data armada"
          description="Tidak ada armada yang cocok dengan filter periode ini."
        />
      )}
    </>
  );
}
