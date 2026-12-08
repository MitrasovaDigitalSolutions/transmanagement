import type { Metadata } from "next";
import { ErrorState } from "@/components/feedback/error-state";
import { ScheduleCalendarClient } from "@/features/schedules/components/schedule-calendar-client";
import { bookingsRepository } from "@/features/schedules/repositories/bookings.repository";
import { schedulesRepository } from "@/features/schedules/repositories/schedules.repository";
import { expandBookingsToSchedules } from "@/features/schedules/utils/booking-schedule-adapter";
import { getAppSession, getCurrentUser } from "@/lib/auth/auth";
import { can } from "@/lib/auth/permissions";
import type { Crew, Facility, Schedule, Vehicle } from "@/types/domain.types";
import { currentMonthJakarta, monthGridRange } from "@/utils/date";

export const metadata: Metadata = {
  title: "Kalender Jadwal",
};

interface SchedulesPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

function readParam(val: string | string[] | undefined): string {
  return typeof val === "string" ? val : "";
}

export default async function SchedulesPage({
  searchParams,
}: SchedulesPageProps): Promise<React.JSX.Element> {
  const params = await searchParams;
  const rawMonth = readParam(params.month);
  const ym = /^\d{4}-\d{2}$/.test(rawMonth)
    ? rawMonth
    : currentMonthJakarta();
  const vehicleIdParam = readParam(params.vehicle_id);
  const numericVehicleId = vehicleIdParam ? Number(vehicleIdParam) : null;

  const [session, user] = await Promise.all([
    getAppSession(),
    getCurrentUser(),
  ]);
  const canViewCrews = user ? can(user.permissions, "crews.view") : false;
  const canViewBookings = user ? can(user.permissions, "bookings.view") : false;
  const canViewFacilities = user
    ? can(user.permissions, "facilities.view")
    : false;
  const validVehicleId =
    numericVehicleId && Number.isInteger(numericVehicleId)
      ? numericVehicleId
      : null;

  const { from, to } = monthGridRange(ym);
  let schedules: Schedule[] = [];
  let vehicles: Vehicle[] = [];
  let drivers: Crew[] = [];
  let kondekturs: Crew[] = [];
  let facilities: Facility[] = [];
  let hasError = false;

  try {
    const [vehRes, activeCrews, facRes] = await Promise.all([
      schedulesRepository.listAllVehicles(session?.accessToken),
      canViewCrews
        ? schedulesRepository.listActiveCrews(session?.accessToken)
        : Promise.resolve([]),
      canViewFacilities
        ? schedulesRepository.listActiveFacilities(session?.accessToken)
        : Promise.resolve([]),
    ]);
    vehicles = vehRes;
    drivers = activeCrews;
    kondekturs = activeCrews;
    facilities = facRes;

    if (canViewBookings) {
      const bookings = await bookingsRepository.listAllConfirmed(
        session?.accessToken,
        validVehicleId
      );
      schedules = expandBookingsToSchedules({
        bookings,
        vehicles,
        crews: activeCrews,
        fromYmd: from,
        toYmd: to,
        vehicleId: validVehicleId,
      });
    } else {
      schedules = await schedulesRepository.listRange(
        { from, to, vehicleId: validVehicleId },
        session?.accessToken
      );
    }
  } catch {
    hasError = true;
  }

  return (
    <div className="space-y-4">
      {hasError ? (
        <ErrorState message="Gagal memuat jadwal kalender dari server." />
      ) : (
        <ScheduleCalendarClient
          initialYm={ym}
          initialVehicleId={vehicleIdParam}
          initialSchedules={schedules}
          vehicles={vehicles}
          drivers={drivers}
          kondekturs={kondekturs}
          facilities={facilities}
        />
      )}
    </div>
  );
}
