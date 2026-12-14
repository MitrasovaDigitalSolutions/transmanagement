"use server";

import { revalidateAppPaths, withAuthAction } from "@/lib/actions/action-runner";
import {
  type CrewListFilters,
  crewsRepository,
} from "@/features/crews/repositories/crews.repository";
import {
  crewSchema,
  type CrewFormValues,
} from "@/features/crews/schemas/crew.schemas";
import type { Crew, SimType } from "@/types/domain.types";
import type { ActionResult, PaginatedResult } from "@/types/http.types";

export async function fetchCrewsPageAction(
  filters: CrewListFilters
): Promise<ActionResult<PaginatedResult<Crew>>> {
  return withAuthAction("crews.view", async ({ accessToken }) => ({
    success: true,
    data: await crewsRepository.list(filters, accessToken),
  }));
}

export async function saveCrewAction(
  id: number | null,
  rawValues: CrewFormValues
): Promise<ActionResult<Crew>> {
  const parsed = crewSchema.safeParse(rawValues);
  if (!parsed.success) {
    return {
      success: false,
      message: parsed.error.issues[0]?.message ?? "Data crew tidak valid.",
    };
  }

  const permission = id ? "crews.update" : "crews.create";
  return withAuthAction(permission, async ({ accessToken }) => {
    const rawSimType = parsed.data.sim_type;
    const simTypeValue: SimType | null =
      rawSimType && rawSimType.length > 0 ? rawSimType : null;

    const payload = {
      name: parsed.data.name.trim(),
      nik: parsed.data.nik?.trim() ? parsed.data.nik.trim() : null,
      phone: parsed.data.phone?.trim() ? parsed.data.phone.trim() : null,
      sim_number: parsed.data.sim_number?.trim()
        ? parsed.data.sim_number.trim()
        : null,
      sim_type: simTypeValue,
      sim_expires_at: parsed.data.sim_expires_at?.trim()
        ? parsed.data.sim_expires_at.trim()
        : null,
      address: parsed.data.address?.trim() ? parsed.data.address.trim() : null,
      status: parsed.data.is_active ? ("active" as const) : ("inactive" as const),
    };

    const data = id
      ? await crewsRepository.update(id, payload, accessToken)
      : await crewsRepository.create(payload, accessToken);

    revalidateAppPaths(["/crews", `/crews/${data.id}`, "/schedules", "/"]);
    return {
      success: true,
      data,
      message: id
        ? "Data crew berhasil diperbarui."
        : "Crew baru berhasil ditambahkan.",
    };
  });
}

export async function deleteCrewAction(id: number): Promise<ActionResult> {
  return withAuthAction("crews.delete", async ({ accessToken }) => {
    await crewsRepository.delete(id, accessToken);
    revalidateAppPaths(["/crews", "/schedules", "/"]);
    return {
      success: true,
      data: undefined,
      message: "Crew berhasil dihapus.",
    };
  });
}
