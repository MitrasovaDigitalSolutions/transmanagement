"use client";

import { AlertTriangle } from "lucide-react";
import { BookingDetailCustomerCard } from "@/features/schedules/components/booking-detail-customer-card";
import { BookingDetailMetaCard } from "@/features/schedules/components/booking-detail-meta-card";
import { BookingDetailPaymentCard } from "@/features/schedules/components/booking-detail-payment-card";
import { BookingDetailTripCard } from "@/features/schedules/components/booking-detail-trip-card";
import { BookingDetailVehiclesCard } from "@/features/schedules/components/booking-detail-vehicles-card";
import type { Booking, Vehicle } from "@/types/domain.types";

interface BookingDetailViewProps {
  booking: Booking;
  contextVehicle?: Vehicle | null;
  contextDateYmd?: string;
}

export function BookingDetailView({
  booking,
  contextVehicle,
  contextDateYmd,
}: BookingDetailViewProps): React.JSX.Element {
  const hasMissingDriver =
    booking.status === "confirmed" && booking.vehicles.some((bv) => !bv.driver);

  return (
    <div className="space-y-3">
      {hasMissingDriver ? (
        <div className="flex items-center gap-2 rounded-2xl border border-amber-500/30 bg-amber-500/10 px-3.5 py-2.5 text-xs font-semibold text-amber-800 dark:text-amber-300">
          <AlertTriangle className="size-4 shrink-0" />
          <span>Sebagian armada belum memiliki driver untuk trip ini.</span>
        </div>
      ) : null}

      <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
        <div className="space-y-3 md:col-span-7">
          <BookingDetailTripCard
            booking={booking}
            contextVehicle={contextVehicle}
            contextDateYmd={contextDateYmd}
          />
          <BookingDetailCustomerCard booking={booking} />
          <BookingDetailVehiclesCard
            booking={booking}
            highlightVehicleId={contextVehicle?.id}
          />
        </div>

        <div className="space-y-3 md:col-span-5">
          <BookingDetailPaymentCard booking={booking} />
          <BookingDetailMetaCard booking={booking} />
        </div>
      </div>
    </div>
  );
}
