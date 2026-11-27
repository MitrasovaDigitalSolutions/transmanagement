import "server-only";
import { serverApi } from "@/lib/http/server-api";
import type { Permission, Role } from "@/types/domain.types";

export interface RolePayload {
  name: string;
  permissions: string[];
}

export const rolesRepository = {
  list(token?: string): Promise<Role[]> {
    return serverApi.get<Role[]>("/roles", { token });
  },

  listPermissions(token?: string): Promise<Permission[]> {
    return serverApi.get<Permission[]>("/permissions", { token });
  },

  create(payload: RolePayload, token?: string): Promise<Role> {
    return serverApi.post<Role>("/roles", payload, { token });
  },

  update(id: number, payload: RolePayload, token?: string): Promise<Role> {
    return serverApi.put<Role>(`/roles/${id}`, payload, { token });
  },

  delete(id: number, token?: string): Promise<undefined> {
    return serverApi.delete(`/roles/${id}`, { token });
  },
};
