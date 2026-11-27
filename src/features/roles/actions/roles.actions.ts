"use server";

import { revalidateAppPaths, withAuthAction } from "@/lib/actions/action-runner";
import { rolesRepository } from "@/features/roles/repositories/roles.repository";
import {
  roleSchema,
  type RoleFormValues,
} from "@/features/roles/schemas/role.schemas";
import type { Role } from "@/types/domain.types";
import type { ActionResult } from "@/types/http.types";

export async function saveRoleAction(
  id: number | null,
  rawValues: RoleFormValues
): Promise<ActionResult<Role>> {
  const parsed = roleSchema.safeParse(rawValues);
  if (!parsed.success) {
    return {
      success: false,
      message: parsed.error.issues[0]?.message ?? "Data role tidak valid.",
    };
  }

  const permission = id ? "roles.update" : "roles.create";
  return withAuthAction(permission, async ({ accessToken }) => {
    const payload = {
      name: parsed.data.name.trim(),
      permissions: parsed.data.permissions,
    };

    const data = id
      ? await rolesRepository.update(id, payload, accessToken)
      : await rolesRepository.create(payload, accessToken);

    revalidateAppPaths(["/roles", "/users"]);
    return {
      success: true,
      data,
      message: id
        ? "Role berhasil diperbarui."
        : "Role baru berhasil dibuat.",
    };
  });
}

export async function deleteRoleAction(id: number): Promise<ActionResult> {
  return withAuthAction("roles.delete", async ({ accessToken }) => {
    await rolesRepository.delete(id, accessToken);
    revalidateAppPaths(["/roles", "/users"]);
    return {
      success: true,
      data: undefined,
      message: "Role berhasil dihapus.",
    };
  });
}
