import { Bus } from "lucide-react";
import { ReportMetric } from "@/features/reports/components/report-metric";
import { VehicleBookingDetails } from "@/features/reports/components/vehicle-booking-details";
import { formatReportMoney, formatReportNumber } from "@/features/reports/utils/report-format";
import type { VehicleReportRow } from "@/types/reports.types";

export function VehicleReportCard({
  row,
}: {
  row: VehicleReportRow;
}): React.JSX.Element {
  return (
    <article className="rounded-xl border border-border bg-card p-2.5 shadow-2xs sm:p-3">
      <div className="flex items-start justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2">
          <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <Bus className="size-3.5" />
          </span>
          <div className="min-w-0">
            <p className="truncate text-xs font-extrabold text-foreground">{row.vehicle.name}</p>
            <p className="truncate text-[10px] text-muted-foreground">
              {row.vehicle.code} · {row.vehicle.plate_number} · {row.vehicle.vehicle_type.name ?? "Tipe —"} · {row.vehicle.seat_capacity} kursi
            </p>
          </div>
        </div>
        <span className="shrink-0 rounded-full bg-muted px-2 py-1 text-[10px] font-bold tabular-nums text-foreground">
          {row.utilization_pct.toFixed(2)}%
        </span>
      </div>
      <div className="mt-2 grid grid-cols-2 gap-x-2 gap-y-1.5 sm:grid-cols-4">
        <ReportMetric label="Booking / batal" value={`${formatReportNumber(row.bookings)} / ${formatReportNumber(row.cancelled)}`} />
        <ReportMetric label="Hari terpakai" value={formatReportNumber(row.booked_days)} />
        <ReportMetric label="Nilai booking" value={formatReportMoney(row.gross_booking_value)} />
        <ReportMetric label="Sisa" value={formatReportMoney(row.outstanding)} />
      </div>
      <div className="mt-2 h-1 overflow-hidden rounded-full bg-muted">
        <div
          className="h-full rounded-full bg-primary transition-[width]"
          style={{ width: `${Math.min(100, row.utilization_pct)}%` }}
        />
      </div>
      <p className="mt-1.5 text-[10px] text-muted-foreground">
        DP {formatReportMoney(row.dp_amount)} · Pelunasan {formatReportMoney(row.settlement_amount)} · Dibayar {formatReportMoney(row.paid_amount)} · Kru {formatReportNumber(row.driver_days)}/{formatReportNumber(row.kondektur_days)} hari
      </p>
      <VehicleBookingDetails row={row} />
    </article>
  );
}
