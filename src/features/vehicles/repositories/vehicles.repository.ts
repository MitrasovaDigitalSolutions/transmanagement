import "server-only";
import { serverApi } from "@/lib/http/server-api";
import type { Vehicle, VehicleStatus, VehicleType } from "@/types/domain.types";
import type { PaginatedResult } from "@/types/http.types";

export interface VehicleListFilters {
  q?: string;
  status?: string;
  vehicle_type_id?: string;
  page?: number;
  per_page?: number;
}

export interface VehiclePayload {
  vehicle_type_id: number;
  code: string;
  name: string;
  plate_number: string;
  seat_capacity: number;
  year: number | null;
  status: VehicleStatus;
  notes: string | null;
}

export const vehiclesRepository = {
  list(
    filters: VehicleListFilters,
    token?: string
  ): Promise<PaginatedResult<Vehicle>> {
    return serverApi.getPaginated<Vehicle>("/vehicles", {
      token,
      query: {
        q: filters.q,
        status: filters.status,
        vehicle_type_id: filters.vehicle_type_id,
        page: filters.page ?? 1,
        per_page: filters.per_page ?? 20,
      },
    });
  },

  listTypes(token?: string): Promise<VehicleType[]> {
    return serverApi.get<VehicleType[]>("/vehicle-types", { token });
  },

  getById(id: number, token?: string): Promise<Vehicle> {
    return serverApi.get<Vehicle>(`/vehicles/${id}`, { token });
  },

  create(payload: VehiclePayload, token?: string): Promise<Vehicle> {
    return serverApi.post<Vehicle>("/vehicles", payload, { token });
  },

  update(
    id: number,
    payload: Partial<VehiclePayload>,
    token?: string
  ): Promise<Vehicle> {
    return serverApi.put<Vehicle>(`/vehicles/${id}`, payload, { token });
  },

  delete(id: number, token?: string): Promise<undefined> {
    return serverApi.delete(`/vehicles/${id}`, { token });
  },
};
