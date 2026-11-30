import { Bus, CalendarCheck, FileWarning, Users } from "lucide-react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { PageHeader } from "@/components/layout/page-header";
import { DashboardStatsCard } from "@/features/dashboard/components/dashboard-stats-card";
import { ExpiringAlertsPanel } from "@/features/dashboard/components/expiring-alerts-panel";
import { MaintenanceVehiclesPanel } from "@/features/dashboard/components/maintenance-vehicles-panel";
import { QuickActionsBar } from "@/features/dashboard/components/quick-actions-bar";
import { getDashboardSummary } from "@/features/dashboard/repositories/dashboard.repository";
import { QuickAddScheduleButton } from "@/features/schedules/components/quick-add-schedule-button";
import { getAppSession, getCurrentUser } from "@/lib/auth/auth";
import { can, canAccessDashboard } from "@/lib/auth/permissions";

export const metadata: Metadata = {
  title: "Dashboard",
};

export default async function DashboardPage(): Promise<React.JSX.Element> {
  const session = await getAppSession();
  const user = await getCurrentUser();
  if (!session?.accessToken || !user) {
    redirect("/login");
  }

  if (!canAccessDashboard(user.permissions)) {
    redirect("/schedules/daily");
  }

  const summary = await getDashboardSummary(
    session.accessToken,
    can(user.permissions, "media.view")
  );

  const readyCount = summary.dailyMeta?.ready ?? 0;
  const totalCount = summary.dailyMeta?.total ?? 0;
  const recordedCount = summary.dailyMeta?.recorded ?? 0;
  const expiryCount =
    summary.expiringDocuments.length + summary.expiringSims.length;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Dashboard Operasional"
        description={`Selamat datang, ${user.name}. Ringkasan kesiapan armada dan awak hari ini.`}
        action={
          <QuickActionsBar primaryAction={<QuickAddScheduleButton />} />
        }
      />

      <div className="grid grid-cols-2 gap-2.5 sm:gap-3.5 xl:grid-cols-4">
        <DashboardStatsCard
          label="Total Kendaraan"
          value={summary.totalVehicles ?? 0}
          sublabel="Unit terdaftar di armada"
          icon={Bus}
          href="/vehicles"
          hasError={summary.errors.vehicles}
        />
        <DashboardStatsCard
          label="Total Crew"
          value={summary.totalCrews ?? 0}
          sublabel="Driver & kondektur"
          icon={Users}
          href="/crews"
          hasError={summary.errors.crews}
        />
        <DashboardStatsCard
          label="Siap Hari Ini"
          value={`${readyCount} / ${totalCount}`}
          sublabel={`${recordedCount} jadwal tercatat`}
          icon={CalendarCheck}
          href="/schedules/daily"
          hasError={summary.errors.daily}
        />
        <DashboardStatsCard
          label="Peringatan Dokumen & SIM"
          value={expiryCount}
          sublabel="Kedaluwarsa atau < 30 hari"
          icon={FileWarning}
          href="/media"
          badge={expiryCount > 0 ? `${expiryCount} Perlu Cek` : undefined}
        />
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <MaintenanceVehiclesPanel
          items={summary.maintenanceItems}
          hasError={summary.errors.daily}
        />
        <ExpiringAlertsPanel
          documents={summary.expiringDocuments}
          sims={summary.expiringSims}
        />
      </div>
    </div>
  );
}
