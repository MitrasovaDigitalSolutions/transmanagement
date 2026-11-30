import type { Metadata } from "next";
import { ErrorState } from "@/components/feedback/error-state";
import { PageHeader } from "@/components/layout/page-header";
import { PublicScheduleSettingsClient } from "@/features/public-schedules/components/public-schedule-settings-client";
import { publicSchedulesRepository } from "@/features/public-schedules/repositories/public-schedules.repository";
import { getAppSession } from "@/lib/auth/auth";
import type { PublicScheduleSetting } from "@/types/domain.types";

export const metadata: Metadata = {
  title: "Pengaturan Jadwal Publik",
};

export default async function PublicScheduleSettingsPage(): Promise<React.JSX.Element> {
  const session = await getAppSession();

  let setting: PublicScheduleSetting = { show_crew: false };
  let hasError = false;

  try {
    setting = await publicSchedulesRepository.getSettings(session?.accessToken);
  } catch {
    hasError = true;
  }

  return (
    <div className="space-y-4">
      <PageHeader
        title="Pengaturan Jadwal Publik"
        description="Atur privasi tampilan awak armada serta salin tautan atau kode embed untuk landing page."
      />
      {hasError ? (
        <ErrorState message="Gagal memuat pengaturan jadwal publik dari server." />
      ) : (
        <PublicScheduleSettingsClient initialSetting={setting} />
      )}
    </div>
  );
}
