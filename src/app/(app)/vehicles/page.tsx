import type { Metadata } from "next";
import { ErrorState } from "@/components/feedback/error-state";
import { PageHeader } from "@/components/layout/page-header";
import { VehiclesTable } from "@/features/vehicles/components/vehicles-table";
import { vehiclesRepository } from "@/features/vehicles/repositories/vehicles.repository";
import { getAppSession, getCurrentUser } from "@/lib/auth/auth";
import { can } from "@/lib/auth/permissions";
import type { Vehicle, VehicleType } from "@/types/domain.types";
import type { PaginationMeta } from "@/types/http.types";

export const metadata: Metadata = {
  title: "Kendaraan",
};

interface VehiclesPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

function readParam(val: string | string[] | undefined): string {
  return typeof val === "string" ? val : "";
}

export default async function VehiclesPage({
  searchParams,
}: VehiclesPageProps): Promise<React.JSX.Element> {
  const params = await searchParams;
  const q = readParam(params.q);
  const status = readParam(params.status);
  const vehicleTypeId = readParam(params.vehicle_type_id);
  const page = Number(readParam(params.page)) || 1;
  const perPage = Number(readParam(params.per_page)) || 20;

  const [session, user] = await Promise.all([
    getAppSession(),
    getCurrentUser(),
  ]);
  const canViewTypes = user ? can(user.permissions, "vehicle-types.view") : false;

  let vehicles: Vehicle[] = [];
  let meta: PaginationMeta = {
    current_page: 1,
    last_page: 1,
    per_page: perPage,
    total: 0,
  };
  let vehicleTypes: VehicleType[] = [];
  let hasError = false;

  try {
    const [listResult, typesResult] = await Promise.all([
      vehiclesRepository.list(
        {
          q: q || undefined,
          status: status || undefined,
          vehicle_type_id: vehicleTypeId || undefined,
          page,
          per_page: perPage,
        },
        session?.accessToken
      ),
      canViewTypes
        ? vehiclesRepository.listTypes(session?.accessToken)
        : Promise.resolve([]),
    ]);
    vehicles = listResult.data;
    meta = listResult.meta;
    vehicleTypes = typesResult;
  } catch {
    hasError = true;
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Daftar Kendaraan"
        description="Kelola unit armada bus, spesifikasi kursi, foto, serta kelengkapan dokumen."
      />
      {hasError ? (
        <ErrorState message="Gagal memuat daftar kendaraan dari server." />
      ) : (
        <VehiclesTable
          vehicles={vehicles}
          meta={meta}
          vehicleTypes={vehicleTypes}
          initialSearch={q}
          initialStatus={status}
          initialTypeId={vehicleTypeId}
        />
      )}
    </div>
  );
}
