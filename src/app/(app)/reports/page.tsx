import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { PageHeader } from "@/components/layout/page-header";
import { ReportsClient } from "@/features/reports/components/reports-client";
import { getCurrentUser } from "@/lib/auth/auth";
import { can } from "@/lib/auth/permissions";
import { todayJakarta } from "@/utils/date";

export const metadata: Metadata = {
  title: "Laporan",
};

export default async function ReportsPage(): Promise<React.JSX.Element> {
  const user = await getCurrentUser();
  if (!user || !can(user.permissions, "analytics.view")) {
    redirect("/forbidden");
  }

  const today = todayJakarta();
  const firstDay = `${today.slice(0, 7)}-01`;
  const [year, month] = today.split("-").map(Number);
  const lastDayOfMonth = `${today.slice(0, 7)}-${String(
    new Date(Date.UTC(year, month, 0)).getUTCDate()
  ).padStart(2, "0")}`;

  return (
    <div className="space-y-4">
      <PageHeader
        title="Laporan"
        description="Ringkasan performa armada dan marketing berdasarkan tanggal perjalanan."
      />
      <ReportsClient initialFrom={firstDay} initialTo={lastDayOfMonth} />
    </div>
  );
}
