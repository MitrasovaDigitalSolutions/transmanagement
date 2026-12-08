"use server";

import { revalidateTag } from "next/cache";
import { bookingsRepository } from "@/features/schedules/repositories/bookings.repository";
import { schedulesRepository } from "@/features/schedules/repositories/schedules.repository";
import {
  scheduleSchema,
  type ScheduleFormValues,
} from "@/features/schedules/schemas/schedule.schemas";
import {
  buildDailyItemsFromBookings,
  expandBookingsToSchedules,
} from "@/features/schedules/utils/booking-schedule-adapter";
import { buildScheduleMutationFields } from "@/features/schedules/utils/schedule-helpers";
import { revalidateAppPaths, withAuthAction } from "@/lib/actions/action-runner";
import type {
  Crew,
  DailyScheduleItem,
  DailyScheduleMeta,
  Facility,
  Schedule,
  ScheduleStatus,
  Vehicle,
} from "@/types/domain.types";
import type { ActionResult } from "@/types/http.types";
import { monthGridRange } from "@/utils/date";

export async function fetchMonthSchedulesAction(params: {
  ym: string;
  vehicleId: number | null;
  status: ScheduleStatus | "";
}): Promise<ActionResult<Schedule[]>> {
  return withAuthAction("schedules.view", async ({ accessToken, user }) => {
    const { from, to } = monthGridRange(params.ym);
    if (user.permissions.includes("bookings.view")) {
      const canViewCrews = user.permissions.includes("crews.view");
      const [bookings, vehicles, activeCrews] = await Promise.all([
        bookingsRepository.listAllConfirmed(accessToken, params.vehicleId),
        schedulesRepository.listAllVehicles(accessToken),
        canViewCrews
          ? schedulesRepository.listActiveCrews(accessToken)
          : Promise.resolve([]),
      ]);
      const data = expandBookingsToSchedules({
        bookings,
        vehicles,
        crews: activeCrews,
        fromYmd: from,
        toYmd: to,
        vehicleId: params.vehicleId,
        status: params.status,
      });
      return { success: true, data };
    }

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
  return withAuthAction("schedules.view", async ({ accessToken, user }) => {
    if (user.permissions.includes("bookings.view")) {
      const canViewCrews = user.permissions.includes("crews.view");
      const [bookings, vehicles, activeCrews] = await Promise.all([
        bookingsRepository.listAllConfirmed(accessToken),
        schedulesRepository.listAllVehicles(accessToken),
        canViewCrews
          ? schedulesRepository.listActiveCrews(accessToken)
          : Promise.resolve([]),
      ]);
      const result = buildDailyItemsFromBookings({
        bookings,
        vehicles,
        crews: activeCrews,
        dateYmd: date,
      });
      return { success: true, data: result };
    }

    const result = await schedulesRepository.getDaily(date, accessToken);
    return { success: true, data: result };
  });
}

export async function fetchScheduleLookupsAction(): Promise<
  ActionResult<{
    vehicles: Vehicle[];
    drivers: Crew[];
    kondekturs: Crew[];
    facilities: Facility[];
  }>
> {
  return withAuthAction("schedules.view", async ({ accessToken, user }) => {
    const canViewCrews = user.permissions.includes("crews.view");
    const canViewFacilities = user.permissions.includes("facilities.view");
    const [vehicles, activeCrews, facilities] = await Promise.all([
      schedulesRepository.listAllVehicles(accessToken),
      canViewCrews
        ? schedulesRepository.listActiveCrews(accessToken)
        : Promise.resolve([]),
      canViewFacilities
        ? schedulesRepository.listActiveFacilities(accessToken)
        : Promise.resolve([]),
    ]);
    return {
      success: true,
      data: {
        vehicles,
        drivers: activeCrews,
        kondekturs: activeCrews,
        facilities,
      },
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
