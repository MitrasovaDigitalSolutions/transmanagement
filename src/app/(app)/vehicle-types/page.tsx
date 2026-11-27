import type { Metadata } from "next";
import { ErrorState } from "@/components/feedback/error-state";
import { PageHeader } from "@/components/layout/page-header";
import { VehicleTypesTable } from "@/features/vehicle-types/components/vehicle-types-table";
import {
  vehicleTypesRepository,
  type VehicleTypeWithCount,
} from "@/features/vehicle-types/repositories/vehicle-types.repository";
import { getAppSession } from "@/lib/auth/auth";

export const metadata: Metadata = {
  title: "Tipe Kendaraan",
};

export default async function VehicleTypesPage(): Promise<React.JSX.Element> {
  const session = await getAppSession();
  let items: VehicleTypeWithCount[] = [];
  let hasError = false;

  try {
    items = await vehicleTypesRepository.listWithCounts(session?.accessToken);
  } catch {
    hasError = true;
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Master Tipe Kendaraan"
        description="Kelola kategori armada seperti Bus, Elf, Hiace, atau MPV."
      />
      {hasError ? (
        <ErrorState message="Gagal memuat daftar tipe kendaraan dari server." />
      ) : (
        <VehicleTypesTable items={items} />
      )}
    </div>
  );
}
