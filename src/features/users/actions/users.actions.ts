"use server";

import { revalidateAppPaths, withAuthAction } from "@/lib/actions/action-runner";
import { usersRepository } from "@/features/users/repositories/users.repository";
import {
  createUserSchema,
  updateUserSchema,
  type UserFormValues,
} from "@/features/users/schemas/user.schemas";
import type { User } from "@/types/domain.types";
import type { ActionResult } from "@/types/http.types";

export async function saveUserAction(
  id: number | null,
  rawValues: UserFormValues
): Promise<ActionResult<User>> {
  const schema = id ? updateUserSchema : createUserSchema;
  const parsed = schema.safeParse(rawValues);
  if (!parsed.success) {
    return {
      success: false,
      message: parsed.error.issues[0]?.message ?? "Data pengguna tidak valid.",
    };
  }

  const permission = id ? "users.update" : "users.create";
  return withAuthAction(permission, async ({ accessToken }) => {
    const data = id
      ? await usersRepository.update(
          id,
          {
            name: parsed.data.name,
            email: parsed.data.email,
            password: parsed.data.password || undefined,
            roles: parsed.data.roles,
          },
          accessToken
        )
      : await usersRepository.create(
          {
            name: parsed.data.name,
            email: parsed.data.email,
            password: parsed.data.password,
            roles: parsed.data.roles,
          },
          accessToken
        );

    revalidateAppPaths(["/users"]);
    return {
      success: true,
      data,
      message: id
        ? "Data pengguna berhasil diperbarui."
        : "Pengguna baru berhasil ditambahkan.",
    };
  });
}

export async function deleteUserAction(id: number): Promise<ActionResult> {
  return withAuthAction("users.delete", async ({ accessToken }) => {
    await usersRepository.delete(id, accessToken);
    revalidateAppPaths(["/users"]);
    return {
      success: true,
      data: undefined,
      message: "Pengguna berhasil dihapus.",
    };
  });
}
