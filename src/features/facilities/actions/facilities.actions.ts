"use server";

import { facilitiesRepository } from "@/features/facilities/repositories/facilities.repository";
import {
  facilitySchema,
  type FacilityFormValues,
} from "@/features/facilities/schemas/facility.schemas";
import { revalidateAppPaths, withAuthAction } from "@/lib/actions/action-runner";
import type { Facility } from "@/types/domain.types";
import type { ActionResult } from "@/types/http.types";

export async function saveFacilityAction(
  id: number | null,
  rawValues: FacilityFormValues
): Promise<ActionResult<Facility>> {
  const parsed = facilitySchema.safeParse(rawValues);
  if (!parsed.success) {
    return {
      success: false,
      message: parsed.error.issues[0]?.message ?? "Data fasilitas tidak valid.",
    };
  }

  const permission = id ? "facilities.update" : "facilities.create";
  return withAuthAction(permission, async ({ accessToken }) => {
    const payload = {
      name: parsed.data.name.trim(),
      description: parsed.data.description?.trim()
        ? parsed.data.description.trim()
        : null,
      is_active: parsed.data.is_active,
    };

    const data = id
      ? await facilitiesRepository.update(id, payload, accessToken)
      : await facilitiesRepository.create(payload, accessToken);

    revalidateAppPaths(["/facilities", "/schedules", "/schedules/daily"]);
    return {
      success: true,
      data,
      message: id
        ? "Fasilitas berhasil diperbarui."
        : "Fasilitas baru berhasil ditambahkan.",
    };
  });
}

export async function deleteFacilityAction(id: number): Promise<ActionResult> {
  return withAuthAction("facilities.delete", async ({ accessToken }) => {
    await facilitiesRepository.delete(id, accessToken);
    revalidateAppPaths(["/facilities", "/schedules", "/schedules/daily"]);
    return {
      success: true,
      data: undefined,
      message: "Fasilitas berhasil dihapus.",
    };
  });
}
