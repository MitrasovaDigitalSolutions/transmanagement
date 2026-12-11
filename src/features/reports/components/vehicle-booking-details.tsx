import { ReportBookingStatus } from "@/features/reports/components/report-booking-status";
import { formatReportMoney } from "@/features/reports/utils/report-format";
import type { VehicleReportRow } from "@/types/reports.types";

export function VehicleBookingDetails({
  row,
}: {
  row: VehicleReportRow;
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
              <span className="font-bold text-foreground">{booking.booking_code}</span>
              <ReportBookingStatus status={booking.status} />
            </div>
            <p className="mt-1 text-muted-foreground">
              {booking.customer_name} · {booking.customer_phone} · {booking.start_date}–{booking.end_date}
            </p>
            <p className="mt-1 font-semibold text-foreground">
              {formatReportMoney(booking.price)} · Dibayar {formatReportMoney(booking.paid_amount)} · Sisa {formatReportMoney(booking.remaining_amount)}
            </p>
            <p className="mt-1 text-[10px] text-muted-foreground">
              {booking.destination ?? "Tujuan —"} · Jemput {booking.pickup_point ?? "—"} · {booking.marketing.name ?? "Marketing —"}
            </p>
            <p className="mt-0.5 text-[10px] text-muted-foreground">
              Jadwal: {booking.schedule_dates.join(", ") || "—"}
            </p>
          </div>
        ))}
      </div>
    </details>
  );
}
