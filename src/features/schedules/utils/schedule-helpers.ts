import type { ScheduleFormValues } from "@/features/schedules/schemas/schedule.schemas";
import type { Schedule, ScheduleStatus, Vehicle } from "@/types/domain.types";
import { toDateOnly, toTime } from "@/utils/date";

export interface ScheduleStatusStyle {
  label: string;
  shortLabel: string;
  pillClass: string;
  cellClass: string;
  dotClass: string;
  cardAccentClass: string;
}

export const SCHEDULE_STATUS_META: Record<ScheduleStatus, ScheduleStatusStyle> = {
  ready: {
    label: "Siap",
    shortLabel: "Siap",
    pillClass:
      "border-emerald-500/30 bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300",
    cellClass:
      "border-emerald-500/30 bg-emerald-50/70 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200",
    dotClass: "bg-emerald-500",
    cardAccentClass: "border-l-4 border-l-emerald-500",
  },
  booked: {
    label: "Terbooking",
    shortLabel: "Booking",
    pillClass:
      "border-blue-500/30 bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300",
    cellClass:
      "border-blue-500/30 bg-blue-50/80 text-blue-800 dark:bg-blue-950/50 dark:text-blue-200",
    dotClass: "bg-blue-500",
    cardAccentClass: "border-l-4 border-l-blue-500",
  },
  in_use: {
    label: "Bertugas",
    shortLabel: "Bertugas",
    pillClass:
      "border-sky-500/30 bg-sky-50 text-sky-700 dark:bg-sky-950/60 dark:text-sky-300",
    cellClass:
      "border-sky-500/30 bg-sky-50/80 text-sky-800 dark:bg-sky-950/50 dark:text-sky-200",
    dotClass: "bg-sky-500",
    cardAccentClass: "border-l-4 border-l-sky-500",
  },
  maintenance: {
    label: "Perawatan",
    shortLabel: "Bengkel",
    pillClass:
      "border-amber-500/30 bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300",
    cellClass:
      "border-amber-500/30 bg-amber-50/80 text-amber-800 dark:bg-amber-950/50 dark:text-amber-200",
    dotClass: "bg-amber-500",
    cardAccentClass: "border-l-4 border-l-amber-500",
  },
  off: {
    label: "Libur",
    shortLabel: "Perpal",
    pillClass:
      "border-border bg-secondary text-secondary-foreground",
    cellClass:
      "border-border bg-muted/80 text-muted-foreground",
    dotClass: "bg-slate-400",
    cardAccentClass: "border-l-4 border-l-slate-400",
  },
};

export interface DayScheduleSummary {
  booked: number;
  readyRecorded: number;
  maintenance: number;
  off: number;
  totalRecorded: number;
  isFullBooked: boolean;
  availableCount: number;
}

export function groupSchedulesByDate(
  schedules: Schedule[]
): Record<string, Schedule[]> {
  const map: Record<string, Schedule[]> = {};
  for (const item of schedules) {
    const key = toDateOnly(item.schedule_date);
    if (!key) {
      continue;
    }
    (map[key] ??= []).push(item);
  }
  return map;
}

export function getDaySummary(
  daySchedules: Schedule[],
  totalActiveVehicles: number
): DayScheduleSummary {
  let booked = 0;
  let readyRecorded = 0;
  let maintenance = 0;
  let off = 0;

  for (const s of daySchedules) {
    if (s.status === "booked" || s.status === "in_use") {
      booked += 1;
    } else if (s.status === "maintenance") {
      maintenance += 1;
    } else if (s.status === "off") {
      off += 1;
    } else {
      readyRecorded += 1;
    }
  }

  const unavailableCount = booked + maintenance + off;
  const availableCount = Math.max(0, totalActiveVehicles - unavailableCount);
  const isFullBooked =
    totalActiveVehicles > 0 && unavailableCount >= totalActiveVehicles;

  return {
    booked,
    readyRecorded,
    maintenance,
    off,
    totalRecorded: daySchedules.length,
    isFullBooked,
    availableCount,
  };
}

export function buildScheduleMutationFields(values: ScheduleFormValues): {
  status: ScheduleStatus;
  departure_time: string | null;
  destination: string | null;
  driver_id: number | null;
  kondektur_id: number | null;
  notes: string | null;
} {
  const notes = values.notes?.trim() ? values.notes.trim() : null;

  if (values.status === "maintenance" || values.status === "off") {
    return {
      status: values.status,
      departure_time: null,
      destination: null,
      driver_id: null,
      kondektur_id: null,
      notes,
    };
  }

  if (values.status === "ready") {
    const useCrew = values.assign_standby_crew;
    return {
      status: "ready",
      departure_time: null,
      destination: null,
      driver_id: useCrew && values.driver_id ? Number(values.driver_id) : null,
      kondektur_id:
        useCrew && values.kondektur_id ? Number(values.kondektur_id) : null,
      notes,
    };
  }

  const normalizedTime = toTime(values.departure_time);
  return {
    status: "in_use",
    departure_time: normalizedTime || null,
    destination: values.destination?.trim() ? values.destination.trim() : null,
    driver_id: values.driver_id ? Number(values.driver_id) : null,
    kondektur_id: values.kondektur_id ? Number(values.kondektur_id) : null,
    notes,
  };
}

export function deriveVehicleTypesFromVehicles(
  vehicles: Vehicle[]
): { id: number; name: string }[] {
  const seen = new Map<number, string>();
  for (const vehicle of vehicles) {
    if (vehicle.vehicle_type && !seen.has(vehicle.vehicle_type.id)) {
      seen.set(vehicle.vehicle_type.id, vehicle.vehicle_type.name);
    }
  }
  return Array.from(seen.entries())
    .map(([id, name]) => ({ id, name }))
    .sort((a, b) => a.name.localeCompare(b.name));
}
