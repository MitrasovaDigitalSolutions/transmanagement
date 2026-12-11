import { Users } from "lucide-react";
import { MarketingBookingDetails } from "@/features/reports/components/marketing-booking-details";
import { ReportMetric } from "@/features/reports/components/report-metric";
import { formatReportMoney, formatReportNumber } from "@/features/reports/utils/report-format";
import type { MarketingReportRow } from "@/types/reports.types";

export function MarketingReportCard({
  row,
}: {
  row: MarketingReportRow;
}): React.JSX.Element {
  return (
    <article className="rounded-xl border border-border bg-card p-2.5 shadow-2xs sm:p-3">
      <div className="flex items-center gap-2">
        <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
          <Users className="size-3.5" />
        </span>
        <div className="min-w-0">
          <p className="truncate text-xs font-extrabold text-foreground">
            {row.marketing.name ?? "Marketing tidak diketahui"}
          </p>
          <p className="text-[10px] text-muted-foreground">
            {formatReportNumber(row.bookings)} booking · {formatReportNumber(row.cancelled)} dibatalkan
          </p>
        </div>
      </div>
      <div className="mt-2 grid grid-cols-2 gap-x-2 gap-y-1.5 sm:grid-cols-4">
        <ReportMetric label="Nilai booking" value={formatReportMoney(row.gross_booking_value)} />
        <ReportMetric label="Penumpang" value={formatReportNumber(row.passengers)} />
        <ReportMetric label="Customer unik" value={formatReportNumber(row.unique_customers)} />
        <ReportMetric label="Rata-rata booking" value={formatReportMoney(row.average_booking_value)} />
      </div>
      <p className="mt-1.5 text-[10px] text-muted-foreground">
        DP {formatReportMoney(row.dp_amount)} · Pelunasan {formatReportMoney(row.settlement_amount)} · Dibayar {formatReportMoney(row.paid_amount)} · Sisa {formatReportMoney(row.outstanding)}
      </p>
      <MarketingBookingDetails row={row} />
    </article>
  );
}
