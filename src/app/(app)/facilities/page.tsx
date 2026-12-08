import type { Metadata } from "next";
import { ErrorState } from "@/components/feedback/error-state";
import { PageHeader } from "@/components/layout/page-header";
import { FacilitiesTable } from "@/features/facilities/components/facilities-table";
import { facilitiesRepository } from "@/features/facilities/repositories/facilities.repository";
import { getAppSession } from "@/lib/auth/auth";
import type { Facility } from "@/types/domain.types";

export const metadata: Metadata = {
  title: "Fasilitas",
};

export default async function FacilitiesPage(): Promise<React.JSX.Element> {
  const session = await getAppSession();
  let facilities: Facility[] = [];
  let hasError = false;

  try {
    facilities = await facilitiesRepository.list(session?.accessToken);
  } catch {
    hasError = true;
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Master Fasilitas"
        description="Kelola daftar fasilitas tambahan yang dapat dipilih pada transaksi booking armada."
      />
      {hasError ? (
        <ErrorState message="Gagal memuat daftar fasilitas dari server." />
      ) : (
        <FacilitiesTable facilities={facilities} />
      )}
    </div>
  );
}
