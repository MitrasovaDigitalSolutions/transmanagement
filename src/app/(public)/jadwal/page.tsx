import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import { ErrorState } from "@/components/feedback/error-state";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { CompanyBrandMark } from "@/components/shared/company-brand-mark";
import { Button } from "@/components/ui/button";
import { getPublicCompanySetting } from "@/features/company-settings/repositories/company-setting.repository";
import { resolveCompanyDisplayName } from "@/features/company-settings/utils/company-brand";
import { PublicScheduleClient } from "@/features/public-schedules/components/public-schedule-client";
import { loadPublicPageInitialData } from "@/features/public-schedules/utils/public-page-params";
import { LANDING_PAGE_URL } from "@/features/public-schedules/utils/public-schedule-helpers";
import { parsePublicPageParams } from "@/features/public-schedules/utils/public-schedule-url";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Cek Ketersediaan & Jadwal Armada",
  description:
    "Cek ketersediaan armada bus berdasarkan tanggal sewa dan kalender bulanan secara real-time.",
  openGraph: {
    title: "Cek Ketersediaan & Jadwal Armada",
    description:
      "Cek ketersediaan armada bus berdasarkan rentang tanggal atau tampilan kalender bulanan.",
    type: "website",
  },
};

interface PublicJadwalPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function PublicJadwalPage({
  searchParams,
}: PublicJadwalPageProps): Promise<React.JSX.Element> {
  const params = await searchParams;
  const state = parsePublicPageParams(params);
  const [{ vehicles, schedules, hasError }, company] = await Promise.all([
    loadPublicPageInitialData(state),
    getPublicCompanySetting(),
  ]);
  const companyName = resolveCompanyDisplayName(company.name);

  return (
    <div className="min-h-screen overflow-x-clip bg-background">
      <header className="sticky top-0 z-20 border-b border-border bg-card/95 backdrop-blur-sm">
        <div className="mx-auto flex h-14 max-w-lg items-center justify-between gap-2.5 px-3.5 sm:max-w-3xl sm:px-6 lg:max-w-5xl">
          <div className="flex min-w-0 items-center gap-2.5">
            <CompanyBrandMark
              name={companyName}
              logoUrl={company.logo_url}
              size="sm"
            />
            <div className="min-w-0">
              <p className="truncate text-xs font-extrabold text-foreground sm:text-sm">
                {companyName}
              </p>
              <p className="hidden text-[11px] text-muted-foreground sm:block">
                Cek Ketersediaan & Jadwal Armada
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button
              render={<a href={LANDING_PAGE_URL} />}
              variant="outline"
              size="sm"
              className="h-8 gap-1.5 rounded-lg text-xs font-semibold"
            >
              <ArrowLeft className="size-3.5" />
              <span className="hidden sm:inline">Kembali ke Website</span>
              <span className="sm:hidden">Beranda</span>
            </Button>
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-lg space-y-4 px-3.5 py-4 pb-8 sm:max-w-3xl sm:px-6 lg:max-w-5xl">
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
          />
        )}
      </main>
    </div>
  );
}
