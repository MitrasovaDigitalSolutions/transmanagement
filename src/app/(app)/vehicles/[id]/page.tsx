import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/layout/page-header";
import { VehicleDetailClient } from "@/features/vehicles/components/vehicle-detail-client";
import { vehiclesRepository } from "@/features/vehicles/repositories/vehicles.repository";
import { ApiError } from "@/lib/api-error";
import { getAppSession, getCurrentUser } from "@/lib/auth/auth";
import { can } from "@/lib/auth/permissions";
import type { VehicleType } from "@/types/domain.types";

export const metadata: Metadata = {
  title: "Detail Kendaraan",
};

interface VehicleDetailPageProps {
  params: Promise<{ id: string }>;
}

export default async function VehicleDetailPage({
  params,
}: VehicleDetailPageProps): Promise<React.JSX.Element> {
  const { id } = await params;
  const vehicleId = Number(id);
  if (!Number.isInteger(vehicleId) || vehicleId <= 0) {
    notFound();
  }

  const [session, user] = await Promise.all([
    getAppSession(),
    getCurrentUser(),
  ]);
  const canViewTypes = user ? can(user.permissions, "vehicle-types.view") : false;

  let vehicle;
  let vehicleTypes: VehicleType[] = [];

  try {
    const [vehResult, typesResult] = await Promise.all([
      vehiclesRepository.getById(vehicleId, session?.accessToken),
      canViewTypes
        ? vehiclesRepository.listTypes(session?.accessToken)
        : Promise.resolve([]),
    ]);
    vehicle = vehResult;
    vehicleTypes = typesResult;
  } catch (error) {
    if (ApiError.isApiError(error) && error.status === 404) {
      notFound();
    }
    throw error;
  }

  return (
    <div className="space-y-4">
      <PageHeader
        backHref="/vehicles"
        backLabel="Daftar Kendaraan"
        title={vehicle.name}
        description={`${vehicle.vehicle_type?.name ?? "Unit"} · ${vehicle.plate_number}`}
      />
      <VehicleDetailClient vehicle={vehicle} vehicleTypes={vehicleTypes} />
    </div>
  );
}
