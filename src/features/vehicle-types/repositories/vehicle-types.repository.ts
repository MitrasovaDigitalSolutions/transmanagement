import "server-only";
import { serverApi } from "@/lib/http/server-api";
import type { Vehicle, VehicleType } from "@/types/domain.types";

export interface VehicleTypeWithCount extends VehicleType {
  vehicle_count: number;
}

export interface VehicleTypePayload {
  name: string;
  description: string | null;
}

export const vehicleTypesRepository = {
  async list(token?: string): Promise<VehicleType[]> {
    return serverApi.get<VehicleType[]>("/vehicle-types", { token });
  },

  async listWithCounts(token?: string): Promise<VehicleTypeWithCount[]> {
    const types = await vehicleTypesRepository.list(token);
    const counts = await Promise.all(
      types.map(async (type) => {
        try {
          const res = await serverApi.getPaginated<Vehicle>("/vehicles", {
            token,
            query: { vehicle_type_id: type.id, per_page: 1 },
          });
          return res.meta.total;
        } catch {
          return 0;
        }
      })
    );

    return types.map((type, index) => ({
      ...type,
      vehicle_count: counts[index] ?? 0,
    }));
  },

  create(payload: VehicleTypePayload, token?: string): Promise<VehicleType> {
    return serverApi.post<VehicleType>("/vehicle-types", payload, { token });
  },

  update(
    id: number,
    payload: VehicleTypePayload,
    token?: string
  ): Promise<VehicleType> {
    return serverApi.put<VehicleType>(`/vehicle-types/${id}`, payload, {
      token,
    });
  },

  delete(id: number, token?: string): Promise<undefined> {
    return serverApi.delete(`/vehicle-types/${id}`, { token });
  },
};
