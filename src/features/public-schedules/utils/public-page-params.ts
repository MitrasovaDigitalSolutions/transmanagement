import "server-only";
import { publicSchedulesRepository } from "@/features/public-schedules/repositories/public-schedules.repository";
import { type PublicUrlState } from "@/features/public-schedules/utils/public-schedule-url";
import type {
  PublicScheduleItem,
  PublicScheduleMeta,
  PublicVehicle,
} from "@/types/domain.types";
import { monthGridRange } from "@/utils/date";

export async function loadPublicPageInitialData(
  state: PublicUrlState
): Promise<{
  vehicles: PublicVehicle[];
  schedules: { data: PublicScheduleItem[]; meta: PublicScheduleMeta } | null;
  hasError: boolean;
}> {
  let fetchWindow: { from: string; to: string } | null = null;
  if (state.tab === "calendar") {
    fetchWindow = monthGridRange(state.ym);
  } else if (state.tab === "availability" && state.from) {
    fetchWindow = { from: state.from, to: state.to || state.from };
  }

  try {
    const vehiclesPromise = publicSchedulesRepository.listPublicVehicles();
    const schedulesPromise = fetchWindow
      ? publicSchedulesRepository.listPublic(fetchWindow)
      : Promise.resolve(null);

    const [vehicles, schedules] = await Promise.all([
      vehiclesPromise,
      schedulesPromise,
    ]);
    return { vehicles, schedules, hasError: false };
  } catch {
    return {
      vehicles: [],
      schedules: null,
      hasError: true,
    };
  }
}
