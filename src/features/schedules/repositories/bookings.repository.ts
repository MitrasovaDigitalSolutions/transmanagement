import "server-only";
import { serverApi } from "@/lib/http/server-api";
import type { Booking, BookingStatus } from "@/types/domain.types";

export interface BookingListFilters {
  status?: BookingStatus;
  from?: string;
  to?: string;
  q?: string;
  vehicleId?: number | null;
  marketingId?: number | null;
  page?: number;
  perPage?: number;
}

export interface BookingVehiclePayload {
  vehicle_id: number;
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
  total_price: number;
  dp_amount: number;
  notes: string | null;
  vehicles: BookingVehiclePayload[];
  facility_ids: number[];
}

export const bookingsRepository = {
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
};
