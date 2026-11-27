import type { Metadata } from "next";
import { ErrorState } from "@/components/feedback/error-state";
import { PageHeader } from "@/components/layout/page-header";
import { ScheduleCalendarClient } from "@/features/schedules/components/schedule-calendar-client";
import { schedulesRepository } from "@/features/schedules/repositories/schedules.repository";
import { getAppSession, getCurrentUser } from "@/lib/auth/auth";
import { can } from "@/lib/auth/permissions";
import type { Crew, Schedule, Vehicle } from "@/types/domain.types";
import { currentMonthJakarta, monthRange } from "@/utils/date";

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

  const { from, to } = monthRange(ym);
  let schedules: Schedule[] = [];
  let vehicles: Vehicle[] = [];
  let drivers: Crew[] = [];
  let kondekturs: Crew[] = [];
  let hasError = false;

  try {
    const [schedRes, vehRes, drvRes, kndRes] = await Promise.all([
      schedulesRepository.listRange(
        {
          from,
          to,
          vehicleId:
            numericVehicleId && Number.isInteger(numericVehicleId)
              ? numericVehicleId
              : null,
        },
        session?.accessToken
      ),
      schedulesRepository.listAllVehicles(session?.accessToken),
      canViewCrews
        ? schedulesRepository.listActiveCrews("driver", session?.accessToken)
        : Promise.resolve([]),
      canViewCrews
        ? schedulesRepository.listActiveCrews("kondektur", session?.accessToken)
        : Promise.resolve([]),
    ]);
    schedules = schedRes;
    vehicles = vehRes;
    drivers = drvRes;
    kondekturs = kndRes;
  } catch {
    hasError = true;
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Kalender Jadwal Armada"
        description="Pantau ketersediaan seluruh unit atau per kendaraan lintas bulan dan tahun."
      />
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
        />
      )}
    </div>
  );
}
