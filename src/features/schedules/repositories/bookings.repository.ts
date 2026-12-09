import "server-only";
import { serverApi } from "@/lib/http/server-api";
import type { Booking, BookingStatus } from "@/types/domain.types";
import type { PaginatedResult } from "@/types/http.types";

export interface BookingListFilters {
  status?: BookingStatus;
  from?: string;
  to?: string;
  q?: string;
  vehicleId?: number | null;
  marketingId?: number | null;
  sort?: "start_date" | "created_at";
  direction?: "asc" | "desc";
  page?: number;
  perPage?: number;
}

export interface BookingVehiclePayload {
  vehicle_id: number;
  price: number;
  dp_amount: number;
  driver_id: number | null;
  kondektur_id: number | null;
}

export interface BookingWritePayload {
  customer_name: string;
  customer_phone: string;
  customer_email: string | null;
  customer_address: string | null;
  marketing_id: number;
  start_date: string;
  end_date: string;
  departure_time: string | null;
  destination: string | null;
  pickup_point: string | null;
  passenger_count: number | null;
  notes: string | null;
  vehicles: BookingVehiclePayload[];
  facility_ids: number[];
}

export interface BulkSettleMeta {
  settled: number;
  already_paid: number;
  total: number;
}

export const bookingsRepository = {
  list(
    filters: BookingListFilters,
    token?: string
  ): Promise<PaginatedResult<Booking>> {
    return serverApi.getPaginated<Booking>("/bookings", {
      token,
      query: {
        status: filters.status,
        from: filters.from,
        to: filters.to,
        q: filters.q,
        vehicle_id: filters.vehicleId ?? undefined,
        marketing_id: filters.marketingId ?? undefined,
        sort: filters.sort ?? "start_date",
        direction: filters.direction ?? "desc",
        page: filters.page ?? 1,
        per_page: filters.perPage ?? 20,
      },
    });
  },
  async listAllConfirmed(
    token?: string,
    vehicleId?: number | null
  ): Promise<Booking[]> {
    const query = {
      status: "confirmed" as const,
      vehicle_id: vehicleId ?? undefined,
      per_page: 100,
      page: 1,
    };

    const firstPage = await serverApi.getPaginated<Booking>("/bookings", {
      token,
      query,
    });

    const totalPages = Math.min(firstPage.meta.last_page, 10);
    if (totalPages <= 1) {
      return firstPage.data;
    }

    const restPages = await Promise.all(
      Array.from({ length: totalPages - 1 }, (_, i) =>
        serverApi.getPaginated<Booking>("/bookings", {
          token,
          query: { ...query, page: i + 2 },
        })
      )
    );

    return [
      ...firstPage.data,
      ...restPages.flatMap((pageResult) => pageResult.data),
    ];
  },

  getById(id: number, token?: string): Promise<Booking> {
    return serverApi.get<Booking>(`/bookings/${id}`, { token });
  },

  create(payload: BookingWritePayload, token?: string): Promise<Booking> {
    return serverApi.post<Booking>("/bookings", payload, { token });
  },

  update(
    id: number,
    payload: BookingWritePayload,
    token?: string
  ): Promise<Booking> {
    return serverApi.put<Booking>(`/bookings/${id}`, payload, { token });
  },

  cancel(id: number, token?: string): Promise<undefined> {
    return serverApi.delete(`/bookings/${id}`, { token });
  },

  settle(id: number, token?: string): Promise<Booking> {
    return serverApi.post<Booking>(`/bookings/${id}/settle`, {}, { token });
  },

  bulkSettle(
    bookingIds: number[],
    token?: string
  ): Promise<{ data: Booking[]; meta: BulkSettleMeta; message?: string }> {
    return serverApi.postWithMeta<Booking[], BulkSettleMeta>(
      "/bookings/bulk-settle",
      { booking_ids: bookingIds },
      { token }
    );
  },
};
