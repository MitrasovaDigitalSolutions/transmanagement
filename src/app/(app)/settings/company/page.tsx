import type { Metadata } from "next";
import { ErrorState } from "@/components/feedback/error-state";
import { PageHeader } from "@/components/layout/page-header";
import { CompanySettingsClient } from "@/features/company-settings/components/company-settings-client";
import { companySettingRepository } from "@/features/company-settings/repositories/company-setting.repository";
import { getAppSession } from "@/lib/auth/auth";
import type { CompanySetting } from "@/types/domain.types";

export const metadata: Metadata = {
  title: "Profil Perusahaan",
};

export default async function CompanySettingsPage(): Promise<React.JSX.Element> {
  const session = await getAppSession();

  let setting: CompanySetting = { name: null, logo_url: null };
  let hasError = false;

  try {
    setting = await companySettingRepository.get(session?.accessToken);
  } catch {
    hasError = true;
  }

  return (
    <div className="space-y-4">
      <PageHeader
        title="Profil Perusahaan"
        description="Kelola identitas, kontak, rekening, logo, dan tanda tangan untuk dokumen perusahaan."
      />
      {hasError ? (
        <ErrorState message="Gagal memuat profil perusahaan dari server." />
      ) : (
        <CompanySettingsClient initialSetting={setting} />
      )}
    </div>
  );
}
