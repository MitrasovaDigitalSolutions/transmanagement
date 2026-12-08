import type { Metadata } from "next";
import { ErrorState } from "@/components/feedback/error-state";
import { DailyScheduleClient } from "@/features/schedules/components/daily-schedule-client";
import { bookingsRepository } from "@/features/schedules/repositories/bookings.repository";
import { schedulesRepository } from "@/features/schedules/repositories/schedules.repository";
import { buildDailyItemsFromBookings } from "@/features/schedules/utils/booking-schedule-adapter";
import { getAppSession, getCurrentUser } from "@/lib/auth/auth";
import { can } from "@/lib/auth/permissions";
import type {
  Crew,
  DailyScheduleItem,
  DailyScheduleMeta,
  Facility,
} from "@/types/domain.types";
import { todayJakarta } from "@/utils/date";

export const metadata: Metadata = {
  title: "Jadwal Harian",
};

interface DailySchedulesPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function DailySchedulesPage({
  searchParams,
}: DailySchedulesPageProps): Promise<React.JSX.Element> {
  const params = await searchParams;
  const rawDate = typeof params.date === "string" ? params.date : "";
  const date = /^\d{4}-\d{2}-\d{2}$/.test(rawDate)
    ? rawDate
    : todayJakarta();

  const [session, user] = await Promise.all([
    getAppSession(),
    getCurrentUser(),
  ]);
  const canViewCrews = user ? can(user.permissions, "crews.view") : false;
  const canViewBookings = user ? can(user.permissions, "bookings.view") : false;
  const canViewFacilities = user
    ? can(user.permissions, "facilities.view")
    : false;

  let dailyData: { data: DailyScheduleItem[]; meta: DailyScheduleMeta } = {
    data: [],
    meta: { date, total: 0, ready: 0, recorded: 0 },
  };
  let drivers: Crew[] = [];
  let kondekturs: Crew[] = [];
  let facilities: Facility[] = [];
  let hasError = false;

  try {
    const facPromise = canViewFacilities
      ? schedulesRepository.listActiveFacilities(session?.accessToken)
      : Promise.resolve([]);

    if (canViewBookings) {
      const [bookings, vehicles, activeCrews, facRes] = await Promise.all([
        bookingsRepository.listAllConfirmed(session?.accessToken),
        schedulesRepository.listAllVehicles(session?.accessToken),
        canViewCrews
          ? schedulesRepository.listActiveCrews(session?.accessToken)
          : Promise.resolve([]),
        facPromise,
      ]);
      drivers = activeCrews;
      kondekturs = activeCrews;
      facilities = facRes;
      dailyData = buildDailyItemsFromBookings({
        bookings,
        vehicles,
        crews: activeCrews,
        dateYmd: date,
      });
    } else {
      const [dailyRes, activeCrews, facRes] = await Promise.all([
        schedulesRepository.getDaily(date, session?.accessToken),
        canViewCrews
          ? schedulesRepository.listActiveCrews(session?.accessToken)
          : Promise.resolve([]),
        facPromise,
      ]);
      dailyData = dailyRes;
      drivers = activeCrews;
      kondekturs = activeCrews;
      facilities = facRes;
    }
  } catch {
    hasError = true;
  }

  return (
    <div className="space-y-4">
      {hasError ? (
        <ErrorState message="Gagal memuat jadwal harian dari server." />
      ) : (
        <DailyScheduleClient
          initialDate={date}
          initialData={dailyData}
          drivers={drivers}
          kondekturs={kondekturs}
          facilities={facilities}
        />
      )}
    </div>
  );
}
