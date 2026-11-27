"use server";

import { revalidateAppPaths, withAuthAction } from "@/lib/actions/action-runner";
import { vehicleTypesRepository } from "@/features/vehicle-types/repositories/vehicle-types.repository";
import { vehicleTypeSchema } from "@/features/vehicle-types/schemas/vehicle-type.schemas";
import type { VehicleType } from "@/types/domain.types";
import type { ActionResult } from "@/types/http.types";

export async function saveVehicleTypeAction(
  id: number | null,
  rawValues: { name: string; description?: string }
): Promise<ActionResult<VehicleType>> {
  const parsed = vehicleTypeSchema.safeParse(rawValues);
  if (!parsed.success) {
    return {
      success: false,
      message: parsed.error.issues[0]?.message ?? "Data tipe kendaraan tidak valid.",
    };
  }

  const permission = id ? "vehicle-types.update" : "vehicle-types.create";
  return withAuthAction(permission, async ({ accessToken }) => {
    const payload = {
      name: parsed.data.name,
      description: parsed.data.description?.trim() ? parsed.data.description.trim() : null,
    };

    const data = id
      ? await vehicleTypesRepository.update(id, payload, accessToken)
      : await vehicleTypesRepository.create(payload, accessToken);

    revalidateAppPaths(["/vehicle-types", "/vehicles"]);
    return {
      success: true,
      data,
      message: id
        ? "Tipe kendaraan berhasil diperbarui."
        : "Tipe kendaraan berhasil ditambahkan.",
    };
  });
}

export async function deleteVehicleTypeAction(
  id: number
): Promise<ActionResult> {
  return withAuthAction("vehicle-types.delete", async ({ accessToken }) => {
    await vehicleTypesRepository.delete(id, accessToken);
    revalidateAppPaths(["/vehicle-types", "/vehicles"]);
    return {
      success: true,
      data: undefined,
      message: "Tipe kendaraan berhasil dihapus.",
    };
  });
}
