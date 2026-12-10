import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import { AppHeader } from "@/components/layout/app-header";
import { AppSidebar } from "@/components/layout/app-sidebar";
import { CrewBottomNav } from "@/components/layout/crew-bottom-nav";
import { MobileBookingFab } from "@/features/schedules/components/mobile-booking-fab";
import { getPublicCompanySetting } from "@/features/company-settings/repositories/company-setting.repository";
import { resolveCompanyDisplayName } from "@/features/company-settings/utils/company-brand";
import { getAppSession, getCurrentUser } from "@/lib/auth/auth";
import { AuthProvider } from "@/providers/auth-provider";

interface AppLayoutProps {
  children: ReactNode;
}

export default async function AppLayout({
  children,
}: AppLayoutProps): Promise<React.JSX.Element> {
  const [session, company] = await Promise.all([
    getAppSession(),
    getPublicCompanySetting(),
  ]);
  if (!session?.accessToken) {
    redirect("/login");
  }

  const user = await getCurrentUser();
  if (!user) {
    redirect("/api/auth/signout?callbackUrl=/login");
  }

  const companyName = resolveCompanyDisplayName(company.name);

  return (
    <AuthProvider user={user}>
      <div className="flex min-h-screen w-full bg-background text-foreground">
        <AppSidebar
          companyName={companyName}
          companyLogoUrl={company.logo_url}
        />

        <div className="flex min-w-0 flex-1 flex-col">
          <AppHeader />
          <main className="mx-auto w-full max-w-7xl flex-1 p-4 pb-24 sm:p-6 lg:pb-6">
            {children}
          </main>
        </div>

        <CrewBottomNav createFab={<MobileBookingFab />} />
      </div>
    </AuthProvider>
  );
}
