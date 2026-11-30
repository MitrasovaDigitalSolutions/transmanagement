import type {
  PublicScheduleItem,
  PublicVehicle,
  ScheduleStatus,
} from "@/types/domain.types";
import {
  daysBetween,
  parseDateOnly,
  shiftDateOnly,
  toDateOnly,
  toTime,
} from "@/utils/date";

export const PUBLIC_SCHEDULES_CACHE_TAG = "public-schedules";
export const PUBLIC_VEHICLES_CACHE_TAG = "public-vehicles";
export const LANDING_PAGE_URL = "https://trans.kspmitrasejatipersada.com";

export interface UnavailableVehicleEntry {
  vehicle: PublicVehicle;
  busySchedules: PublicScheduleItem[];
  busyDates: string[];
  hasBooked: boolean;
  totalDays: number;
}

export function isBusyPublicStatus(status: ScheduleStatus): boolean {
  return status !== "ready";
}

function compareVehicleCode(aCode: string, bCode: string): number {
  return aCode.localeCompare(bCode, "id", {
    numeric: true,
    sensitivity: "base",
  });
}

function compareDepartureTime(
  aTime: string | null | undefined,
  bTime: string | null | undefined
): number {
  const normA = toTime(aTime);
  const normB = toTime(bTime);
  if (normA && !normB) return -1;
  if (!normA && normB) return 1;
  if (normA && normB) return normA.localeCompare(normB);
  return 0;
}

export function computeRangeAvailability(
  vehicles: PublicVehicle[],
  schedules: PublicScheduleItem[],
  from: string,
  to: string
): {
  available: PublicVehicle[];
  unavailable: UnavailableVehicleEntry[];
  totalDays: number;
} {
  const totalDays = Math.max(1, daysBetween(from, to));
  const busyByVehicle = new Map<number, PublicScheduleItem[]>();

  for (const sched of schedules) {
    if (!isBusyPublicStatus(sched.status)) continue;
    const dateKey = toDateOnly(sched.schedule_date);
    if (!dateKey || dateKey < from || dateKey > to) continue;
    const list = busyByVehicle.get(sched.vehicle.id) ?? [];
    list.push({ ...sched, schedule_date: dateKey });
    busyByVehicle.set(sched.vehicle.id, list);
  }

  const available: PublicVehicle[] = [];
  const unavailable: UnavailableVehicleEntry[] = [];

  for (const vehicle of vehicles) {
    const busy = busyByVehicle.get(vehicle.id) ?? [];
    if (busy.length === 0) {
      available.push(vehicle);
      continue;
    }

    const sortedBusy = [...busy].sort((a, b) => {
      const dateDiff = a.schedule_date.localeCompare(b.schedule_date);
      if (dateDiff !== 0) return dateDiff;
      return compareDepartureTime(a.departure_time, b.departure_time);
    });
    const busyDates = Array.from(
      new Set(sortedBusy.map((s) => s.schedule_date))
    ).sort();

    unavailable.push({
      vehicle,
      busySchedules: sortedBusy,
      busyDates,
      hasBooked: sortedBusy.some((s) => s.status === "in_use"),
      totalDays,
    });
  }

  available.sort((a, b) => compareVehicleCode(a.code, b.code));
  unavailable.sort((a, b) => {
    const countDiff = a.busyDates.length - b.busyDates.length;
    if (countDiff !== 0) return countDiff;
    return compareVehicleCode(a.vehicle.code, b.vehicle.code);
  });

  return { available, unavailable, totalDays };
}

export function groupBusySchedulesByDate(
  schedules: PublicScheduleItem[]
): Record<string, PublicScheduleItem[]> {
  const map: Record<string, PublicScheduleItem[]> = {};
  for (const sched of schedules) {
    if (!isBusyPublicStatus(sched.status)) continue;
    const dateKey = toDateOnly(sched.schedule_date);
    if (!dateKey) continue;
    (map[dateKey] ??= []).push({ ...sched, schedule_date: dateKey });
  }

  for (const list of Object.values(map)) {
    list.sort((a, b) => {
      const timeDiff = compareDepartureTime(a.departure_time, b.departure_time);
      if (timeDiff !== 0) return timeDiff;
      return compareVehicleCode(a.vehicle.code, b.vehicle.code);
    });
  }

  return map;
}

export function derivePublicVehicleTypesFromVehicles(
  vehicles: PublicVehicle[]
): { id: number; name: string }[] {
  const seen = new Map<number, string>();
  for (const vehicle of vehicles) {
    if (!seen.has(vehicle.vehicle_type.id)) {
      seen.set(vehicle.vehicle_type.id, vehicle.vehicle_type.name);
    }
  }
  return Array.from(seen.entries())
    .map(([id, name]) => ({ id, name }))
    .sort((a, b) => a.name.localeCompare(b.name));
}

export function filterVehiclesBySelection(
  vehicles: PublicVehicle[],
  typeId: string,
  vehicleId: string
): PublicVehicle[] {
  return vehicles.filter((v) => {
    if (vehicleId && String(v.id) !== vehicleId) return false;
    return !typeId || String(v.vehicle_type.id) === typeId;
  });
}

export function getUpcomingWeekendRange(todayYmd: string): {
  from: string;
  to: string;
} {
  const parsed = parseDateOnly(todayYmd);
  const day = parsed ? parsed.getDay() : 1;
  if (day === 6) {
    return { from: todayYmd, to: shiftDateOnly(todayYmd, 1) };
  }
  if (day === 0) {
    return {
      from: shiftDateOnly(todayYmd, 6),
      to: shiftDateOnly(todayYmd, 7),
    };
  }
  const daysToSat = 6 - day;
  return {
    from: shiftDateOnly(todayYmd, daysToSat),
    to: shiftDateOnly(todayYmd, daysToSat + 1),
  };
}

export function buildEmbedSnippet(origin: string): string {
  const cleanOrigin = origin.replace(/\/+$/, "");
  return [
    `<section id="jadwal-armada">`,
    `  <iframe`,
    `    id="tm-schedule-embed"`,
    `    src="${cleanOrigin}/embed/jadwal"`,
    `    title="Cek Ketersediaan & Jadwal Armada"`,
    `    style="width: 100%; min-height: 540px; border: 0; overflow: hidden;"`,
    `    loading="lazy"`,
    `  ></iframe>`,
    `</section>`,
    ``,
    `<script>`,
    `  window.addEventListener("message", function (event) {`,
    `    if (event.origin !== "${cleanOrigin}") return;`,
    `    if (event.data && event.data.type === "TM_EMBED_HEIGHT") {`,
    `      var iframe = document.getElementById("tm-schedule-embed");`,
    `      if (iframe && typeof event.data.height === "number") {`,
    `        iframe.style.height = Math.max(460, event.data.height) + "px";`,
    `      }`,
    `    }`,
    `  });`,
    `</script>`,
  ].join("\n");
}
