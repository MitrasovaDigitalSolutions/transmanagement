import "server-only";
import { serverApi } from "@/lib/http/server-api";
import type { Role, User } from "@/types/domain.types";
import type { PaginatedResult } from "@/types/http.types";

export interface UserCreatePayload {
  name: string;
  email: string;
  password: string;
  roles: string[];
}

export interface UserUpdatePayload {
  name?: string;
  email?: string;
  password?: string;
  roles?: string[];
}

export const usersRepository = {
  list(
    page = 1,
    perPage = 20,
    token?: string
  ): Promise<PaginatedResult<User>> {
    return serverApi.getPaginated<User>("/users", {
      token,
      query: { page, per_page: perPage },
    });
  },

  listRoles(token?: string): Promise<Role[]> {
    return serverApi.get<Role[]>("/roles", { token });
  },

  create(payload: UserCreatePayload, token?: string): Promise<User> {
    return serverApi.post<User>("/users", payload, { token });
  },

  update(
    id: number,
    payload: UserUpdatePayload,
    token?: string
  ): Promise<User> {
    return serverApi.put<User>(`/users/${id}`, payload, { token });
  },

  delete(id: number, token?: string): Promise<undefined> {
    return serverApi.delete(`/users/${id}`, { token });
  },
};
