import type { Metadata } from "next";
import { ErrorState } from "@/components/feedback/error-state";
import { PageHeader } from "@/components/layout/page-header";
import { BookingsListClient } from "@/features/schedules/components/bookings-list-client";
import { bookingsRepository } from "@/features/schedules/repositories/bookings.repository";
import { schedulesRepository } from "@/features/schedules/repositories/schedules.repository";
import { getAppSession, getCurrentUser } from "@/lib/auth/auth";
import { can } from "@/lib/auth/permissions";
import type {
  Booking,
  BookingStatus,
  Crew,
  Facility,
  Vehicle,
} from "@/types/domain.types";
import type { PaginationMeta } from "@/types/http.types";

export const metadata: Metadata = {
  title: "Daftar Booking",
};

interface BookingsPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

function readParam(val: string | string[] | undefined): string {
  return typeof val === "string" ? val : "";
}

export default async function BookingsPage({
  searchParams,
}: BookingsPageProps): Promise<React.JSX.Element> {
  const params = await searchParams;
  const q = readParam(params.q);
  const statusParam = readParam(params.status);
  const status: BookingStatus | undefined =
    statusParam === "confirmed" || statusParam === "cancelled"
      ? statusParam
      : undefined;
  const vehicleIdParam = readParam(params.vehicle_id);
  const marketingIdParam = readParam(params.marketing_id);
  const sortParam = readParam(params.sort) === "created_at" ? "created_at" : "start_date";
  const directionParam = readParam(params.direction) === "asc" ? "asc" : "desc";
  const page = Number(readParam(params.page)) || 1;
  const perPage = Number(readParam(params.per_page)) || 20;

  const [session, user] = await Promise.all([getAppSession(), getCurrentUser()]);
  const canViewCrews = user ? can(user.permissions, "crews.view") : false;
  const canViewFacilities = user ? can(user.permissions, "facilities.view") : false;

  let bookings: Booking[] = [];
  let meta: PaginationMeta = { current_page: 1, last_page: 1, per_page: perPage, total: 0 };
  let vehicles: Vehicle[] = [];
  let crews: Crew[] = [];
  let facilities: Facility[] = [];
  let hasError = false;

  try {
    const [bookingsRes, vehRes, crewRes, facRes] = await Promise.all([
      bookingsRepository.list(
        {
          q: q || undefined,
          status,
          vehicleId: vehicleIdParam ? Number(vehicleIdParam) : null,
          marketingId: marketingIdParam ? Number(marketingIdParam) : null,
          sort: sortParam,
          direction: directionParam,
          page,
          perPage,
        },
        session?.accessToken
      ),
      schedulesRepository.listAllVehicles(session?.accessToken),
      canViewCrews
        ? schedulesRepository.listActiveCrews(session?.accessToken)
        : Promise.resolve([]),
      canViewFacilities
        ? schedulesRepository.listActiveFacilities(session?.accessToken)
        : Promise.resolve([]),
    ]);
    bookings = bookingsRes.data;
    meta = bookingsRes.meta;
    vehicles = vehRes;
    crews = crewRes;
    facilities = facRes;
  } catch {
    hasError = true;
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Daftar Booking"
        description="Pantau seluruh transaksi booking, status pembayaran, serta cetak Kwitansi & SPJ PDF."
      />
      {hasError ? (
        <ErrorState message="Gagal memuat daftar booking dari server." />
      ) : (
        <BookingsListClient
          bookings={bookings}
          meta={meta}
          vehicles={vehicles}
          crews={crews}
          facilities={facilities}
          initialSearch={q}
          initialStatus={statusParam}
          initialVehicleId={vehicleIdParam}
          initialMarketingId={marketingIdParam}
          initialSortKey={`${sortParam}:${directionParam}`}
        />
      )}
    </div>
  );
}
