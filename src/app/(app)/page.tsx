import {
  AlertTriangle,
  Bus,
  CalendarCheck,
  Wallet,
} from "lucide-react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { PageHeader } from "@/components/layout/page-header";
import { DashboardClient } from "@/app/(app)/dashboard-client";
import { DashboardStatsCard } from "@/features/dashboard/components/dashboard-stats-card";
import { QuickActionsBar } from "@/features/dashboard/components/quick-actions-bar";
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
  const attentionCount =
    summary.urgentUnpaidBookings.length +
    summary.missingDriverBookings.length +
    summary.expiringDocuments.length +
    summary.expiringSims.length;

  return (
    <div className="space-y-4">
      <PageHeader
        title="Dashboard Operasional"
        description={`Selamat datang, ${user.name}. ${summary.totalVehicles ?? 0} armada · ${summary.totalCrews ?? 0} crew terdaftar.`}
        action={
          <QuickActionsBar primaryAction={<QuickAddScheduleButton />} />
        }
      />

      <div className="grid grid-cols-2 gap-2.5 sm:gap-3.5 xl:grid-cols-4">
        <DashboardStatsCard
          label="Tersedia Hari Ini"
          value={`${readyCount} / ${totalCount}`}
          sublabel={`${recordedCount} unit terbooking`}
          icon={Bus}
          href="/schedules/daily"
          tone="emerald"
          hasError={summary.errors.daily}
        />
        <DashboardStatsCard
          label="Berangkat Hari Ini"
          value={summary.todayBookings.length}
          sublabel={`${summary.upcomingBookings.length} jadwal 7 hari ke depan`}
          icon={CalendarCheck}
          href="/schedules"
          tone="primary"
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
            summary.unpaidBookingsCount > 0 ? "Perlu Tagih" : undefined
          }
          tone={summary.unpaidBookingsCount > 0 ? "amber" : "emerald"}
          hasError={summary.errors.bookings}
        />
        <DashboardStatsCard
          label="Perlu Perhatian"
          value={attentionCount}
          sublabel="H-3 lunas · kru · SIM/dok"
          icon={AlertTriangle}
          href="#perlu-perhatian"
          badge={attentionCount > 0 ? `${attentionCount} Item` : undefined}
          tone={attentionCount > 0 ? "rose" : "emerald"}
        />
      </div>

      <DashboardClient summary={summary} />
    </div>
  );
}
