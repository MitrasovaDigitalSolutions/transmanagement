import type { Metadata } from "next";
import { ErrorState } from "@/components/feedback/error-state";
import { PageHeader } from "@/components/layout/page-header";
import { VehicleForm } from "@/features/vehicles/components/vehicle-form";
import { vehiclesRepository } from "@/features/vehicles/repositories/vehicles.repository";
import { getAppSession } from "@/lib/auth/auth";
import type { VehicleType } from "@/types/domain.types";

export const metadata: Metadata = {
  title: "Tambah Kendaraan",
};

export default async function NewVehiclePage(): Promise<React.JSX.Element> {
  const session = await getAppSession();
  let vehicleTypes: VehicleType[] = [];
  let hasError = false;

  try {
    vehicleTypes = await vehiclesRepository.listTypes(session?.accessToken);
  } catch {
    hasError = true;
  }

  return (
    <div className="space-y-6">
      <PageHeader
        backHref="/vehicles"
        backLabel="Daftar Kendaraan"
        title="Tambah Kendaraan Baru"
        description="Daftarkan unit armada baru ke sistem. Foto & dokumen bisa diunggah setelah unit tersimpan."
      />
      {hasError ? (
        <ErrorState message="Gagal memuat master tipe kendaraan." />
      ) : (
        <VehicleForm vehicleTypes={vehicleTypes} />
      )}
    </div>
  );
}
