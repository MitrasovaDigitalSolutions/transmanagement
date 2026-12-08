import "server-only";
import { serverApi } from "@/lib/http/server-api";
import type { Facility } from "@/types/domain.types";

export interface FacilityPayload {
  name: string;
  description: string | null;
  is_active: boolean;
}

export const facilitiesRepository = {
  list(token?: string, activeOnly?: boolean): Promise<Facility[]> {
    return serverApi.get<Facility[]>("/facilities", {
      token,
      query: activeOnly === undefined ? undefined : { active: activeOnly ? 1 : 0 },
    });
  },

  create(payload: FacilityPayload, token?: string): Promise<Facility> {
    return serverApi.post<Facility>("/facilities", payload, { token });
  },

  update(
    id: number,
    payload: FacilityPayload,
    token?: string
  ): Promise<Facility> {
    return serverApi.put<Facility>(`/facilities/${id}`, payload, { token });
  },

  delete(id: number, token?: string): Promise<undefined> {
    return serverApi.delete(`/facilities/${id}`, { token });
  },
};
