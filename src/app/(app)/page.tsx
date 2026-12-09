import {
  CalendarCheck,
  FileWarning,
  ReceiptText,
  Wallet,
} from "lucide-react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { PageHeader } from "@/components/layout/page-header";
import { DashboardStatsCard } from "@/features/dashboard/components/dashboard-stats-card";
import { ExpiringAlertsPanel } from "@/features/dashboard/components/expiring-alerts-panel";
import { QuickActionsBar } from "@/features/dashboard/components/quick-actions-bar";
import { TodayUpcomingBookingsPanel } from "@/features/dashboard/components/today-upcoming-bookings-panel";
import { getDashboardSummary } from "@/features/dashboard/repositories/dashboard.repository";
import { QuickAddScheduleButton } from "@/features/schedules/components/quick-add-schedule-button";
import { getAppSession, getCurrentUser } from "@/lib/auth/auth";
import { can, canAccessDashboard } from "@/lib/auth/permissions";
import { formatRupiah } from "@/utils/format";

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
    can(user.permissions, "media.view"),
    can(user.permissions, "bookings.view")
  );

  const readyCount = summary.dailyMeta?.ready ?? 0;
  const totalCount = summary.dailyMeta?.total ?? 0;
  const recordedCount = summary.dailyMeta?.recorded ?? 0;
  const expiryCount =
    summary.expiringDocuments.length + summary.expiringSims.length;

  return (
    <div className="space-y-5">
      <PageHeader
        title="Dashboard Operasional"
        description={`Selamat datang, ${user.name}. ${summary.totalVehicles ?? 0} armada · ${summary.totalCrews ?? 0} crew terdaftar.`}
        action={
          <QuickActionsBar primaryAction={<QuickAddScheduleButton />} />
        }
      />

      <div className="grid grid-cols-2 gap-2.5 sm:gap-3.5 xl:grid-cols-4">
        <DashboardStatsCard
          label="Siap Hari Ini"
          value={`${readyCount} / ${totalCount}`}
          sublabel={`${recordedCount} unit terbooking`}
          icon={CalendarCheck}
          href="/schedules/daily"
          hasError={summary.errors.daily}
        />
        <DashboardStatsCard
          label="Booking Aktif"
          value={summary.activeBookingsCount}
          sublabel={`${summary.todayBookings.length} hari ini · ${summary.upcomingBookings.length} segera`}
          icon={ReceiptText}
          href="/bookings"
          hasError={summary.errors.bookings}
        />
        <DashboardStatsCard
          label="Belum Lunas"
          value={summary.unpaidBookingsCount}
          sublabel={
            summary.totalRemainingAmount > 0
              ? `Sisa ${formatRupiah(summary.totalRemainingAmount)}`
              : "Semua booking lunas"
          }
          icon={Wallet}
          href="/bookings?status=confirmed"
          badge={
            summary.unpaidBookingsCount > 0 ? "Perlu Pelunasan" : undefined
          }
          hasError={summary.errors.bookings}
        />
        <DashboardStatsCard
          label="Dokumen & SIM"
          value={expiryCount}
          sublabel="Kedaluwarsa atau < 30 hari"
          icon={FileWarning}
          href="/media"
          badge={expiryCount > 0 ? `${expiryCount} Perlu Cek` : undefined}
        />
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <TodayUpcomingBookingsPanel
          todayBookings={summary.todayBookings}
          upcomingBookings={summary.upcomingBookings}
          hasError={summary.errors.bookings}
        />
        <ExpiringAlertsPanel
          documents={summary.expiringDocuments}
          sims={summary.expiringSims}
        />
      </div>
    </div>
  );
}
