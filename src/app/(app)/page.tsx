import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { DashboardClient } from "@/app/(app)/dashboard-client";
import { getDashboardSummary } from "@/features/dashboard/repositories/dashboard.repository";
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

  const canViewAnalytics = can(user.permissions, "analytics.view");
  const summary = await getDashboardSummary(
    session.accessToken,
    can(user.permissions, "media.view"),
    can(user.permissions, "bookings.view"),
    canViewAnalytics
  );

  return (
    <DashboardClient
      userName={user.name}
      summary={summary}
      canViewAnalytics={canViewAnalytics}
    />
  );
}
