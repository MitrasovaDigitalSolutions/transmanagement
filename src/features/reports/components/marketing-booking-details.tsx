import { ReportBookingStatus } from "@/features/reports/components/report-booking-status";
import { formatReportMoney, formatReportNumber } from "@/features/reports/utils/report-format";
import type { MarketingReportRow } from "@/types/reports.types";

export function MarketingBookingDetails({
  row,
}: {
  row: MarketingReportRow;
}): React.JSX.Element {
  return (
    <details className="mt-2 border-t border-border pt-2">
      <summary className="cursor-pointer text-[11px] font-semibold text-primary">
        Detail booking ({row.bookings_detail?.length ?? 0})
      </summary>
      <div className="mt-2 space-y-1.5">
        {row.bookings_detail?.map((booking) => (
          <div
            key={booking.id}
            className="rounded-lg border border-border bg-muted/20 p-2.5 text-[11px]"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-bold text-foreground">
                {booking.booking_code} · {booking.customer_name}
              </span>
              <ReportBookingStatus status={booking.status} />
            </div>
            <p className="mt-1 text-muted-foreground">
              {booking.start_date}–{booking.end_date} · {booking.destination ?? "Tujuan —"} · Jemput {booking.pickup_point ?? "—"}
            </p>
            <p className="mt-1 text-muted-foreground">
              {formatReportNumber(booking.passenger_count)} penumpang · {booking.vehicles.map((vehicle) => vehicle.name ?? vehicle.code ?? "Armada").join(", ") || "Tanpa armada"}
            </p>
            <p className="mt-1 font-semibold text-foreground">
              {formatReportMoney(booking.total_price)} · Dibayar {formatReportMoney(booking.paid_amount)} · Sisa {formatReportMoney(booking.remaining_amount)}
            </p>
            {booking.facilities.length > 0 ? (
              <p className="mt-1 text-[10px] text-muted-foreground">
                Fasilitas: {booking.facilities.map((facility) => facility.name).join(", ")}
              </p>
            ) : null}
          </div>
        ))}
      </div>
    </details>
  );
}
