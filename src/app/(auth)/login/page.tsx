import type { Metadata } from "next";
import { Suspense } from "react";
import { LoginForm } from "@/features/auth/components/login-form";
import { getPublicCompanySetting } from "@/features/company-settings/repositories/company-setting.repository";
import { resolveCompanyDisplayName } from "@/features/company-settings/utils/company-brand";

export const metadata: Metadata = {
  title: "Masuk",
};

export default async function LoginPage(): Promise<React.JSX.Element> {
  const company = await getPublicCompanySetting();
  const companyName = resolveCompanyDisplayName(company.name);

  return (
    <Suspense
      fallback={
        <div className="mx-auto h-96 w-full max-w-md animate-pulse rounded-2xl bg-card" />
      }
    >
      <LoginForm companyName={companyName} companyLogoUrl={company.logo_url} />
    </Suspense>
  );
}
