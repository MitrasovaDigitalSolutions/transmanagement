import type { BookingVehicleRowValues } from "@/features/schedules/schemas/booking.schemas";
import type { Booking, Vehicle } from "@/types/domain.types";
import { formatDateId, toDateOnly } from "@/utils/date";

export interface VehicleRangeAvailability {
  vehicle: Vehicle;
  available: boolean;
  conflictDateLabel: string | null;
}

export function classifyVehiclesForRange(params: {
  vehicles: Vehicle[];
  confirmedBookings: Booking[];
  startDate: string;
  endDate: string;
  excludeBookingId?: number | null;
}): VehicleRangeAvailability[] {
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

  const available: VehicleRangeAvailability[] = [];
  const booked: VehicleRangeAvailability[] = [];

  for (const vehicle of vehicles) {
    if (vehicle.status !== "active") continue;
    const conflict = conflictByVehicle.get(vehicle.id);
    if (conflict) {
      const cStart = toDateOnly(conflict.start_date);
      const cEnd = toDateOnly(conflict.end_date) || cStart;
      const conflictDateLabel =
        cStart === cEnd
          ? formatDateId(cStart, "d MMM")
          : `${formatDateId(cStart, "d MMM")} – ${formatDateId(cEnd, "d MMM")}`;
      booked.push({ vehicle, available: false, conflictDateLabel });
    } else {
      available.push({ vehicle, available: true, conflictDateLabel: null });
    }
  }

  return [...available, ...booked];
}

export function toggleVehicleInRows(
  current: readonly BookingVehicleRowValues[],
  vehicleId: string
): BookingVehicleRowValues[] {
  const existingIdx = current.findIndex((r) => r.vehicle_id === vehicleId);
  if (existingIdx >= 0) {
    if (current.length > 1) {
      return current.filter((_, idx) => idx !== existingIdx);
    }
    const first = current.at(0);
    return first ? [{ ...first, vehicle_id: "" }] : [];
  }

  const emptyIdx = current.findIndex((r) => !r.vehicle_id);
  if (emptyIdx >= 0) {
    return current.map((row, idx) =>
      idx === emptyIdx ? { ...row, vehicle_id: vehicleId } : row
    );
  }

  return [
    ...current,
    {
      vehicle_id: vehicleId,
      price: "",
      dp_amount: "",
      driver_id: "",
      kondektur_id: "",
    },
  ];
}
