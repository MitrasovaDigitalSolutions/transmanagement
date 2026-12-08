import type {
  Booking,
  BookingVehicle,
  Crew,
  DailyScheduleItem,
  DailyScheduleMeta,
  Schedule,
  ScheduleStatus,
  Vehicle,
} from "@/types/domain.types";
import { shiftDateOnly, toDateOnly } from "@/utils/date";

function buildSyntheticVehicle(bv: BookingVehicle): Vehicle {
  return {
    id: bv.vehicle.id,
    vehicle_type_id: 0,
    code: bv.vehicle.code,
    name: bv.vehicle.name,
    plate_number: bv.vehicle.plate_number,
    seat_capacity: 0,
    year: null,
    status: "active",
    notes: null,
    thumbnail_url: bv.vehicle.thumbnail_url,
    created_at: "",
    updated_at: "",
  };
}

function buildSyntheticCrew(
  summary: { id: number; name: string } | null,
  crewsMap: Map<number, Crew>
): Crew | null {
  if (!summary) return null;
  const full = crewsMap.get(summary.id);
  if (full) return full;
  return {
    id: summary.id,
    name: summary.name,
    nik: null,
    phone: null,
    sim_number: null,
    sim_type: null,
    sim_expires_at: null,
    address: null,
    status: "active",
    created_at: "",
    updated_at: "",
  };
}

function buildScheduleRecord(
  booking: Booking,
  bv: BookingVehicle,
  dateYmd: string,
  dayOffset: number,
  vehiclesMap: Map<number, Vehicle>,
  crewsMap: Map<number, Crew>
): Schedule {
  const vehicle = vehiclesMap.get(bv.vehicle.id) ?? buildSyntheticVehicle(bv);
  const driver = buildSyntheticCrew(bv.driver, crewsMap);
  const kondektur = buildSyntheticCrew(bv.kondektur, crewsMap);
  const start = toDateOnly(booking.start_date);
  const end = toDateOnly(booking.end_date) || start;
  const uniqueId = booking.id * 1_000_000 + bv.id * 1_000 + dayOffset;

  return {
    id: uniqueId,
    vehicle_id: bv.vehicle.id,
    booking_id: booking.id,
    booking_vehicle_id: bv.id,
    schedule_date: dateYmd,
    status: "booked",
    departure_time: booking.departure_time,
    destination: booking.destination,
    driver_id: bv.driver?.id ?? null,
    kondektur_id: bv.kondektur?.id ?? null,
    notes: booking.notes,
    vehicle,
    driver,
    kondektur,
    booking: {
      id: booking.id,
      status: booking.status,
      start_date: start,
      end_date: end,
    },
    bookingDetail: booking,
    created_at: "",
    updated_at: "",
  };
}

export function expandBookingsToSchedules(params: {
  bookings: Booking[];
  vehicles: Vehicle[];
  crews: Crew[];
  fromYmd: string;
  toYmd: string;
  vehicleId?: number | null;
  status?: ScheduleStatus | "";
}): Schedule[] {
  const { bookings, vehicles, crews, fromYmd, toYmd, vehicleId, status } = params;

  if (status && status !== "booked") {
    return [];
  }

  const vehiclesMap = new Map(vehicles.map((v) => [v.id, v]));
  const crewsMap = new Map(crews.map((c) => [c.id, c]));
  const result: Schedule[] = [];

  for (const booking of bookings) {
    if (booking.status !== "confirmed") continue;

    const start = toDateOnly(booking.start_date);
    const end = toDateOnly(booking.end_date) || start;
    if (!start || end < fromYmd || start > toYmd) continue;

    const rangeStart = start < fromYmd ? fromYmd : start;
    const rangeEnd = end > toYmd ? toYmd : end;

    for (const bv of booking.vehicles) {
      if (vehicleId && bv.vehicle.id !== vehicleId) continue;

      let cursor = rangeStart;
      let guard = 0;
      while (cursor <= rangeEnd && guard < 366) {
        result.push(
          buildScheduleRecord(booking, bv, cursor, guard, vehiclesMap, crewsMap)
        );
        cursor = shiftDateOnly(cursor, 1);
        guard += 1;
      }
    }
  }

  return result;
}

export function buildDailyItemsFromBookings(params: {
  bookings: Booking[];
  vehicles: Vehicle[];
  crews: Crew[];
  dateYmd: string;
}): { data: DailyScheduleItem[]; meta: DailyScheduleMeta } {
  const { bookings, vehicles, crews, dateYmd } = params;
  const activeVehicles = vehicles.filter((v) => v.status === "active");

  const daySchedules = expandBookingsToSchedules({
    bookings,
    vehicles: activeVehicles,
    crews,
    fromYmd: dateYmd,
    toYmd: dateYmd,
  });

  const scheduleByVehicle = new Map<number, Schedule>();
  for (const sched of daySchedules) {
    scheduleByVehicle.set(sched.vehicle_id, sched);
  }

  let readyCount = 0;
  let recordedCount = 0;

  const data: DailyScheduleItem[] = activeVehicles.map((vehicle) => {
    const schedule = scheduleByVehicle.get(vehicle.id) ?? null;
    if (schedule) {
      recordedCount += 1;
      return {
        vehicle,
        schedule,
        status: schedule.status,
        is_recorded: true,
      };
    }
    readyCount += 1;
    return {
      vehicle,
      schedule: null,
      status: "ready",
      is_recorded: false,
    };
  });

  return {
    data,
    meta: {
      date: dateYmd,
      total: activeVehicles.length,
      ready: readyCount,
      recorded: recordedCount,
    },
  };
}
