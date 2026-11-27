import "server-only";
import { serverApi } from "@/lib/http/server-api";
import type { Crew, CrewType, SimType, VehicleStatus } from "@/types/domain.types";
import type { PaginatedResult } from "@/types/http.types";

export interface CrewListFilters {
  q?: string;
  type?: string;
  status?: string;
  page?: number;
  per_page?: number;
}

export interface CrewPayload {
  name: string;
  type: CrewType;
  nik: string | null;
  phone: string | null;
  sim_number: string | null;
  sim_type: SimType | null;
  sim_expires_at: string | null;
  address: string | null;
  status: VehicleStatus;
}

export const crewsRepository = {
  list(
    filters: CrewListFilters,
    token?: string
  ): Promise<PaginatedResult<Crew>> {
    return serverApi.getPaginated<Crew>("/crews", {
      token,
      query: {
        q: filters.q,
        type: filters.type,
        status: filters.status,
        page: filters.page ?? 1,
        per_page: filters.per_page ?? 20,
      },
    });
  },

  getById(id: number, token?: string): Promise<Crew> {
    return serverApi.get<Crew>(`/crews/${id}`, { token });
  },

  create(payload: CrewPayload, token?: string): Promise<Crew> {
    return serverApi.post<Crew>("/crews", payload, { token });
  },

  update(
    id: number,
    payload: Partial<CrewPayload>,
    token?: string
  ): Promise<Crew> {
    return serverApi.put<Crew>(`/crews/${id}`, payload, { token });
  },

  delete(id: number, token?: string): Promise<undefined> {
    return serverApi.delete(`/crews/${id}`, { token });
  },
};
