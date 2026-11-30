"use server";

import { revalidateTag } from "next/cache";
import { publicSchedulesRepository } from "@/features/public-schedules/repositories/public-schedules.repository";
import { PUBLIC_SCHEDULES_CACHE_TAG } from "@/features/public-schedules/utils/public-schedule-helpers";
import { revalidateAppPaths, withAuthAction } from "@/lib/actions/action-runner";
import type { PublicScheduleSetting } from "@/types/domain.types";
import type { ActionResult } from "@/types/http.types";

export async function getPublicScheduleSettingsAction(): Promise<
  ActionResult<PublicScheduleSetting>
> {
  return withAuthAction("schedules.update", async ({ accessToken }) => {
    const data = await publicSchedulesRepository.getSettings(accessToken);
    return { success: true, data };
  });
}

export async function updatePublicScheduleSettingsAction(
  showCrew: boolean
): Promise<ActionResult<PublicScheduleSetting>> {
  if (typeof showCrew !== "boolean") {
    return {
      success: false,
      message: "Nilai pengaturan crew harus berupa boolean.",
    };
  }

  return withAuthAction("schedules.update", async ({ accessToken }) => {
    const data = await publicSchedulesRepository.updateSettings(
      showCrew,
      accessToken
    );
    revalidateTag(PUBLIC_SCHEDULES_CACHE_TAG, { expire: 0 });
    revalidateAppPaths([
      "/settings/public-schedule",
      "/jadwal",
      "/embed/jadwal",
    ]);
    return {
      success: true,
      data,
      message: "Pengaturan jadwal publik berhasil diperbarui.",
    };
  });
}
