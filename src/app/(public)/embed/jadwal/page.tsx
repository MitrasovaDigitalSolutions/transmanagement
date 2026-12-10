import type { Metadata } from "next";
import { ErrorState } from "@/components/feedback/error-state";
import { getPublicCompanySetting } from "@/features/company-settings/repositories/company-setting.repository";
import { resolveCompanyDisplayName } from "@/features/company-settings/utils/company-brand";
import { PublicScheduleClient } from "@/features/public-schedules/components/public-schedule-client";
import { loadPublicPageInitialData } from "@/features/public-schedules/utils/public-page-params";
import { parsePublicPageParams } from "@/features/public-schedules/utils/public-schedule-url";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Embed Ketersediaan & Jadwal Armada",
};

interface EmbedJadwalPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function EmbedJadwalPage({
  searchParams,
}: EmbedJadwalPageProps): Promise<React.JSX.Element> {
  const params = await searchParams;
  const state = parsePublicPageParams(params);
  const [{ vehicles, schedules, hasError }, company] = await Promise.all([
    loadPublicPageInitialData(state),
    getPublicCompanySetting(),
  ]);
  const companyName = resolveCompanyDisplayName(company.name);

  return (
    <main className="mx-auto max-w-lg overflow-x-clip p-2.5 sm:max-w-3xl sm:p-3 lg:max-w-5xl">
      {hasError ? (
        <ErrorState message="Gagal memuat data armada dari server." />
      ) : (
        <PublicScheduleClient
          initialTab={state.tab}
          initialFrom={state.from}
          initialTo={state.to}
          initialYm={state.ym}
          initialVehicleId={state.vehicleId}
          initialVehicles={vehicles}
          initialSchedules={schedules}
          companyName={companyName}
          companyPhone={company.phone ?? null}
          isEmbed
        />
      )}
    </main>
  );
}
