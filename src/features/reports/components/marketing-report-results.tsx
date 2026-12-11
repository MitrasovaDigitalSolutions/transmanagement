"use client";

import { BarChart3, Users } from "lucide-react";
import { EmptyState } from "@/components/feedback/empty-state";
import { MarketingReportCard } from "@/features/reports/components/marketing-report-card";
import { ReportSummaryCard } from "@/features/reports/components/report-summary-card";
import { formatReportMoney, formatReportNumber } from "@/features/reports/utils/report-format";
import type { MarketingReport } from "@/types/reports.types";

interface MarketingReportResultsProps {
  report: MarketingReport;
}

export function MarketingReportResults({
  report,
}: MarketingReportResultsProps): React.JSX.Element {
  return (
    <>
      <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
        <ReportSummaryCard label="Booking / batal" value={`${formatReportNumber(report.totals.bookings)} / ${formatReportNumber(report.totals.cancelled)}`} icon={BarChart3} />
        <ReportSummaryCard label="Nilai booking" value={formatReportMoney(report.totals.gross_booking_value)} icon={BarChart3} />
        <ReportSummaryCard label="Sisa pembayaran" value={formatReportMoney(report.totals.outstanding)} icon={BarChart3} />
        <ReportSummaryCard label="Penumpang" value={formatReportNumber(report.totals.passengers)} icon={Users} />
      </div>
      {report.rows.length > 0 ? (
        <div className="grid gap-2 sm:grid-cols-2">
          {report.rows.map((row) => (
            <MarketingReportCard
              key={row.marketing.id ?? "unknown"}
              row={row}
            />
          ))}
        </div>
      ) : (
        <EmptyState
          title="Belum ada data marketing"
          description="Tidak ada aktivitas marketing yang cocok dengan filter periode ini."
        />
      )}
    </>
  );
}
