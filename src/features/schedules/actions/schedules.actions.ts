"use server";

import { revalidateTag } from "next/cache";
import { revalidateAppPaths, withAuthAction } from "@/lib/actions/action-runner";
import { schedulesRepository } from "@/features/schedules/repositories/schedules.repository";
import {
  scheduleSchema,
  type ScheduleFormValues,
} from "@/features/schedules/schemas/schedule.schemas";
import { buildScheduleMutationFields } from "@/features/schedules/utils/schedule-helpers";
import type {
  Crew,
  DailyScheduleItem,
  DailyScheduleMeta,
  Schedule,
  ScheduleStatus,
  Vehicle,
} from "@/types/domain.types";
import type { ActionResult } from "@/types/http.types";
import { monthRange } from "@/utils/date";

export async function fetchMonthSchedulesAction(params: {
  ym: string;
  vehicleId: number | null;
  status: ScheduleStatus | "";
}): Promise<ActionResult<Schedule[]>> {
  return withAuthAction("schedules.view", async ({ accessToken }) => {
    const { from, to } = monthRange(params.ym);
    const data = await schedulesRepository.listRange(
      {
        from,
        to,
        vehicleId: params.vehicleId,
        status: params.status,
      },
      accessToken
    );
    return { success: true, data };
  });
}

export async function fetchDailySchedulesAction(
  date: string
): Promise<ActionResult<{ data: DailyScheduleItem[]; meta: DailyScheduleMeta }>> {
  return withAuthAction("schedules.view", async ({ accessToken }) => {
    const result = await schedulesRepository.getDaily(date, accessToken);
    return { success: true, data: result };
  });
}

export async function fetchScheduleLookupsAction(): Promise<
  ActionResult<{ vehicles: Vehicle[]; drivers: Crew[]; kondekturs: Crew[] }>
> {
  return withAuthAction("schedules.view", async ({ accessToken, user }) => {
    const canViewCrews = user.permissions.includes("crews.view");
    const [vehicles, drivers, kondekturs] = await Promise.all([
      schedulesRepository.listAllVehicles(accessToken),
      canViewCrews
        ? schedulesRepository.listActiveCrews("driver", accessToken)
        : Promise.resolve([]),
      canViewCrews
        ? schedulesRepository.listActiveCrews("kondektur", accessToken)
        : Promise.resolve([]),
    ]);
    return {
      success: true,
      data: { vehicles, drivers, kondekturs },
    };
  });
}

export async function createScheduleAction(
  rawValues: ScheduleFormValues
): Promise<ActionResult<Schedule[]>> {
  const parsed = scheduleSchema.safeParse(rawValues);
  if (!parsed.success) {
    return {
      success: false,
      message: parsed.error.issues[0]?.message ?? "Data jadwal tidak valid.",
    };
  }

  return withAuthAction("schedules.create", async ({ accessToken }) => {
    const fields = buildScheduleMutationFields(parsed.data);
    const isRange = Boolean(
      parsed.data.end_date && parsed.data.end_date > parsed.data.start_date
    );
    const payload = isRange
      ? {
          vehicle_id: Number(parsed.data.vehicle_id),
          start_date: parsed.data.start_date,
          end_date: parsed.data.end_date,
          ...fields,
        }
      : {
          vehicle_id: Number(parsed.data.vehicle_id),
          schedule_date: parsed.data.start_date,
          ...fields,
        };

    const result = await schedulesRepository.create(payload, accessToken);
    revalidateTag("public-schedules", { expire: 0 });
    revalidateAppPaths(["/schedules", "/schedules/daily", "/", "/jadwal", "/embed/jadwal"]);
    const savedCount = result.meta.saved || result.data.length;
    return {
      success: true,
      data: result.data,
      message:
        savedCount > 1
          ? `${savedCount} jadwal berhasil disimpan.`
          : "Jadwal berhasil disimpan.",
    };
  });
}

export async function updateScheduleAction(
  id: number,
  rawValues: ScheduleFormValues
): Promise<ActionResult<Schedule>> {
  const parsed = scheduleSchema.safeParse(rawValues);
  if (!parsed.success) {
    return {
      success: false,
      message: parsed.error.issues[0]?.message ?? "Data jadwal tidak valid.",
    };
  }

  return withAuthAction("schedules.update", async ({ accessToken }) => {
    const fields = buildScheduleMutationFields(parsed.data);
    const payload = {
      vehicle_id: Number(parsed.data.vehicle_id),
      schedule_date: parsed.data.start_date,
      ...fields,
    };

    const data = await schedulesRepository.update(id, payload, accessToken);
    revalidateTag("public-schedules", { expire: 0 });
    revalidateAppPaths(["/schedules", "/schedules/daily", "/", "/jadwal", "/embed/jadwal"]);
    return {
      success: true,
      data,
      message: "Jadwal berhasil diperbarui.",
    };
  });
}

export async function deleteScheduleAction(id: number): Promise<ActionResult> {
  return withAuthAction("schedules.delete", async ({ accessToken }) => {
    await schedulesRepository.delete(id, accessToken);
    revalidateTag("public-schedules", { expire: 0 });
    revalidateAppPaths(["/schedules", "/schedules/daily", "/", "/jadwal", "/embed/jadwal"]);
    return {
      success: true,
      data: undefined,
      message: "Jadwal berhasil dihapus.",
    };
  });
}
