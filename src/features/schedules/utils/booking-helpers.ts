import type { OptionItem } from "@/components/ui/input-option";
import type { BookingWritePayload } from "@/features/schedules/repositories/bookings.repository";
import type { BookingFormValues } from "@/features/schedules/schemas/booking.schemas";
import type { Booking, PaymentStatus, Vehicle } from "@/types/domain.types";
import {
  daysBetween,
  formatDateId,
  toDateOnly,
  toTime,
  todayJakarta,
} from "@/utils/date";

export function parseRupiahInput(raw: string | undefined): number {
  if (!raw) return 0;
  const digits = raw.replace(/[^\d]/g, "");
  if (!digits) return 0;
  const parsed = Number.parseInt(digits, 10);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
}

export function sumVehiclePrices(
  vehicles: readonly { price?: string }[]
): number {
  return vehicles.reduce((sum, row) => sum + parseRupiahInput(row.price), 0);
}

export function sumVehicleDps(
  vehicles: readonly { dp_amount?: string }[]
): number {
  return vehicles.reduce((sum, row) => sum + parseRupiahInput(row.dp_amount), 0);
}

export function computeBookingPricing(
  totalPrice: number,
  dpAmount: number,
  settlementAmount = 0
): { remainingAmount: number; paymentStatus: PaymentStatus } {
  const safeTotal = Math.max(0, Math.round(totalPrice));
  const safePaid = Math.max(0, Math.round(dpAmount)) + Math.max(0, Math.round(settlementAmount));
  const remainingAmount = Math.max(0, safeTotal - safePaid);

  let paymentStatus: PaymentStatus = "unpaid";
  if (safePaid >= safeTotal && safeTotal > 0) {
    paymentStatus = "paid";
  } else if (safePaid > 0) {
    paymentStatus = "dp_paid";
  } else if (safeTotal === 0) {
    paymentStatus = "paid";
  }

  return { remainingAmount, paymentStatus };
}

export function isBookingLockedByPaid(
  booking:
    | Pick<Booking, "payment_status" | "total_price" | "dp_amount" | "settlement_amount">
    | null
    | undefined
): boolean {
  if (!booking) return false;
  const hasPricing =
    booking.total_price > 0 ||
    booking.dp_amount > 0 ||
    (booking.settlement_amount ?? 0) > 0;
  return hasPricing && booking.payment_status === "paid";
}

export function countBookingDays(startDate: string, endDate: string): number {
  if (!startDate) return 0;
  const effectiveEnd = endDate && endDate >= startDate ? endDate : startDate;
  return Math.max(1, daysBetween(startDate, effectiveEnd));
}

export function buildBookingMutationPayload(
  values: BookingFormValues
): BookingWritePayload {
  const normalizedTime = toTime(values.departure_time);
  const parsedPassengers = values.passenger_count.trim()
    ? Number.parseInt(values.passenger_count.trim(), 10)
    : null;
  return {
    customer_name: values.customer_name.trim(),
    customer_phone: values.customer_phone.trim() || "-",
    customer_email: values.customer_email.trim() || null,
    customer_address: values.customer_address.trim() || null,
    marketing_id: Number(values.marketing_id),
    start_date: values.start_date,
    end_date: values.end_date || values.start_date,
    departure_time: normalizedTime || null,
    destination: values.destination.trim() || null,
    pickup_point: values.pickup_point.trim() || null,
    passenger_count:
      parsedPassengers && Number.isFinite(parsedPassengers) && parsedPassengers >= 1
        ? parsedPassengers
        : null,
    notes: values.notes.trim() || null,
    facility_ids: values.facility_ids,
    vehicles: values.vehicles.map((row) => ({
      vehicle_id: Number(row.vehicle_id),
      price: parseRupiahInput(row.price),
      dp_amount: parseRupiahInput(row.dp_amount),
      driver_id: row.driver_id ? Number(row.driver_id) : null,
      kondektur_id: row.kondektur_id ? Number(row.kondektur_id) : null,
    })),
  };
}

export function bookingToFormValues(
  booking: Booking | null,
  defaultVehicleId: number | null,
  defaultDate: string
): BookingFormValues {
  if (booking) {
    const start = toDateOnly(booking.start_date);
    const end = toDateOnly(booking.end_date) || start;
    return {
      customer_name: booking.customer_name,
      customer_phone:
        booking.customer_phone === "-" ? "" : booking.customer_phone,
      customer_email: booking.customer_email ?? "",
      customer_address: booking.customer_address ?? "",
      marketing_id: booking.marketing ? String(booking.marketing.id) : "",
      start_date: start,
      end_date: end,
      departure_time: toTime(booking.departure_time),
      destination: booking.destination ?? "",
      pickup_point: booking.pickup_point ?? "",
      passenger_count: booking.passenger_count
        ? String(booking.passenger_count)
        : "",
      notes: booking.notes ?? "",
      facility_ids: booking.facilities?.map((f) => f.id) ?? [],
      vehicles:
        booking.vehicles.length > 0
          ? booking.vehicles.map((bv) => ({
              vehicle_id: String(bv.vehicle.id),
              price: bv.price && bv.price > 0 ? String(bv.price) : "",
              dp_amount:
                bv.dp_amount && bv.dp_amount > 0 ? String(bv.dp_amount) : "",
              driver_id: bv.driver ? String(bv.driver.id) : "",
              kondektur_id: bv.kondektur ? String(bv.kondektur.id) : "",
            }))
          : [
              {
                vehicle_id: "",
                price: "",
                dp_amount: "",
                driver_id: "",
                kondektur_id: "",
              },
            ],
    };
  }

  const initialDate = defaultDate || todayJakarta();
  return {
    customer_name: "",
    customer_phone: "",
    customer_email: "",
    customer_address: "",
    marketing_id: "",
    start_date: initialDate,
    end_date: initialDate,
    departure_time: "",
    destination: "",
    pickup_point: "",
    passenger_count: "",
    notes: "",
    facility_ids: [],
    vehicles: [
      {
        vehicle_id: defaultVehicleId ? String(defaultVehicleId) : "",
        price: "",
        dp_amount: "",
        driver_id: "",
        kondektur_id: "",
      },
    ],
  };
}

export function buildBookingVehicleOptions(params: {
  vehicles: Vehicle[];
  confirmedBookings: Booking[];
  startDate: string;
  endDate: string;
  excludeBookingId?: number | null;
}): OptionItem[] {
  const { vehicles, confirmedBookings, startDate, endDate, excludeBookingId } =
    params;
  const rangeStart = toDateOnly(startDate);
  const rangeEnd = toDateOnly(endDate) || rangeStart;

  const conflictByVehicle = new Map<number, Booking>();
  if (rangeStart) {
    for (const b of confirmedBookings) {
      if (b.status !== "confirmed") continue;
      if (excludeBookingId && b.id === excludeBookingId) continue;
      const bStart = toDateOnly(b.start_date);
      const bEnd = toDateOnly(b.end_date) || bStart;
      if (!bStart || bEnd < rangeStart || bStart > rangeEnd) continue;
      for (const bv of b.vehicles) {
        if (!conflictByVehicle.has(bv.vehicle.id)) {
          conflictByVehicle.set(bv.vehicle.id, b);
        }
      }
    }
  }

  const available: OptionItem[] = [];
  const booked: OptionItem[] = [];

  for (const v of vehicles) {
    if (v.status !== "active") continue;
    const conflict = conflictByVehicle.get(v.id);
    if (conflict) {
      const cStart = toDateOnly(conflict.start_date);
      const cEnd = toDateOnly(conflict.end_date) || cStart;
      const dateLabel =
        cStart === cEnd
          ? formatDateId(cStart, "d MMM")
          : `${formatDateId(cStart, "d MMM")} – ${formatDateId(cEnd, "d MMM")}`;
      booked.push({
        value: String(v.id),
        label: v.name,
        description: `Sudah dibooking (${dateLabel}) · tidak bisa dipilih`,
        badge: "Terbooking",
        disabled: true,
      });
    } else {
      available.push({
        value: String(v.id),
        label: v.name,
        description: `${v.plate_number} · ${v.seat_capacity} kursi`,
      });
    }
  }

  return [...available, ...booked];
}
