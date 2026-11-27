import type { Metadata } from "next";
import { ErrorState } from "@/components/feedback/error-state";
import { PageHeader } from "@/components/layout/page-header";
import { DailyScheduleClient } from "@/features/schedules/components/daily-schedule-client";
import { schedulesRepository } from "@/features/schedules/repositories/schedules.repository";
import { getAppSession, getCurrentUser } from "@/lib/auth/auth";
import { can } from "@/lib/auth/permissions";
import type { Crew, DailyScheduleItem, DailyScheduleMeta } from "@/types/domain.types";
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

  let dailyData: { data: DailyScheduleItem[]; meta: DailyScheduleMeta } = {
    data: [],
    meta: { date, total: 0, ready: 0, recorded: 0 },
  };
  let drivers: Crew[] = [];
  let kondekturs: Crew[] = [];
  let hasError = false;

  try {
    const [dailyRes, drvRes, kndRes] = await Promise.all([
      schedulesRepository.getDaily(date, session?.accessToken),
      canViewCrews
        ? schedulesRepository.listActiveCrews("driver", session?.accessToken)
        : Promise.resolve([]),
      canViewCrews
        ? schedulesRepository.listActiveCrews("kondektur", session?.accessToken)
        : Promise.resolve([]),
    ]);
    dailyData = dailyRes;
    drivers = drvRes;
    kondekturs = kndRes;
  } catch {
    hasError = true;
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Jadwal Harian Armada"
        description="Status kesiapan dan penugasan seluruh unit kendaraan untuk satu hari."
      />
      {hasError ? (
        <ErrorState message="Gagal memuat jadwal harian dari server." />
      ) : (
        <DailyScheduleClient
          initialDate={date}
          initialData={dailyData}
          drivers={drivers}
          kondekturs={kondekturs}
        />
      )}
    </div>
  );
}
