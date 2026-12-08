import type {
  DailyScheduleItem,
  Schedule,
  ScheduleStatus,
  Vehicle,
} from "@/types/domain.types";
import { formatDateId, shiftDateOnly, toTime } from "@/utils/date";

export const STATUS_MONITORING_WEIGHT: Record<ScheduleStatus, number> = {
  booked: 0,
  in_use: 0,
  maintenance: 1,
  off: 2,
  ready: 3,
};

export function compareVehicleCode(aCode: string, bCode: string): number {
  return aCode.localeCompare(bCode, "id", {
    numeric: true,
    sensitivity: "base",
  });
}

export function compareDepartureTime(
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

export function isMissingDriverAlert(
  status: ScheduleStatus,
  schedule: Schedule | null
): boolean {
  if (status !== "booked" && status !== "in_use") return false;
  return !schedule?.driver && !schedule?.driver_id;
}

export function sortDailyItemsForMonitoring(
  items: DailyScheduleItem[]
): DailyScheduleItem[] {
  return [...items].sort((a, b) => {
    const weightDiff =
      STATUS_MONITORING_WEIGHT[a.status] - STATUS_MONITORING_WEIGHT[b.status];
    if (weightDiff !== 0) return weightDiff;

    if (a.status === "booked" || a.status === "in_use") {
      const timeDiff = compareDepartureTime(
        a.schedule?.departure_time,
        b.schedule?.departure_time
      );
      if (timeDiff !== 0) return timeDiff;
    }

    if (a.status === "ready") {
      const recordedDiff = Number(b.is_recorded) - Number(a.is_recorded);
      if (recordedDiff !== 0) return recordedDiff;
    }

    return compareVehicleCode(a.vehicle.code, b.vehicle.code);
  });
}

export function partitionDailyItems(items: DailyScheduleItem[]): {
  active: DailyScheduleItem[];
  ready: DailyScheduleItem[];
} {
  const sorted = sortDailyItemsForMonitoring(items);
  const active: DailyScheduleItem[] = [];
  const ready: DailyScheduleItem[] = [];

  for (const item of sorted) {
    if (item.status === "ready") {
      ready.push(item);
    } else {
      active.push(item);
    }
  }

  return { active, ready };
}

export function matchesDailySearch(
  item: DailyScheduleItem,
  query: string
): boolean {
  const q = query.trim().toLowerCase();
  if (!q) return true;

  const fields = [
    item.vehicle.code,
    item.vehicle.plate_number,
    item.vehicle.name,
    item.vehicle.vehicle_type?.name,
    item.schedule?.destination,
    item.schedule?.driver?.name,
    item.schedule?.kondektur?.name,
    item.schedule?.notes,
    item.schedule?.bookingDetail?.customer_name,
    item.schedule?.bookingDetail?.customer_phone,
    item.schedule?.bookingDetail?.marketing?.name,
  ];

  return fields.some(
    (field) => typeof field === "string" && field.toLowerCase().includes(q)
  );
}

export function sortSchedulesByPriority(schedules: Schedule[]): Schedule[] {
  return [...schedules].sort((a, b) => {
    const weightDiff =
      STATUS_MONITORING_WEIGHT[a.status] - STATUS_MONITORING_WEIGHT[b.status];
    if (weightDiff !== 0) return weightDiff;

    if (a.status === "booked" || a.status === "in_use") {
      const timeDiff = compareDepartureTime(a.departure_time, b.departure_time);
      if (timeDiff !== 0) return timeDiff;
    }

    const codeA = a.vehicle?.code ?? String(a.vehicle_id);
    const codeB = b.vehicle?.code ?? String(b.vehicle_id);
    return compareVehicleCode(codeA, codeB);
  });
}

export interface DayDetailRow {
  vehicle: Vehicle;
  schedule: Schedule | null;
  status: ScheduleStatus;
}

export interface DayDetailSummary {
  active: DayDetailRow[];
  ready: DayDetailRow[];
  counts: {
    all: number;
    inUse: number;
    unavailable: number;
    ready: number;
  };
}

export function buildSortedDayDetailRows(
  vehicles: Vehicle[],
  daySchedules: Schedule[]
): DayDetailSummary {
  const scheduleByVehicle = new Map<number, Schedule>();
  for (const sched of daySchedules) {
    scheduleByVehicle.set(sched.vehicle_id, sched);
  }

  const active: DayDetailRow[] = [];
  const ready: DayDetailRow[] = [];
  let inUse = 0;
  let unavailable = 0;

  for (const vehicle of vehicles) {
    const schedule = scheduleByVehicle.get(vehicle.id) ?? null;
    const status: ScheduleStatus = schedule?.status ?? "ready";
    const row: DayDetailRow = { vehicle, schedule, status };

    if (status === "ready") {
      ready.push(row);
    } else {
      active.push(row);
      if (status === "booked" || status === "in_use") inUse += 1;
      else unavailable += 1;
    }
  }

  active.sort((a, b) => {
    const weightDiff =
      STATUS_MONITORING_WEIGHT[a.status] - STATUS_MONITORING_WEIGHT[b.status];
    if (weightDiff !== 0) return weightDiff;

    if (a.status === "booked" || a.status === "in_use") {
      const timeDiff = compareDepartureTime(
        a.schedule?.departure_time,
        b.schedule?.departure_time
      );
      if (timeDiff !== 0) return timeDiff;
    }

    return compareVehicleCode(a.vehicle.code, b.vehicle.code);
  });

  ready.sort((a, b) => {
    const recordedDiff = Number(b.schedule !== null) - Number(a.schedule !== null);
    if (recordedDiff !== 0) return recordedDiff;
    return compareVehicleCode(a.vehicle.code, b.vehicle.code);
  });

  return {
    active,
    ready,
    counts: {
      all: vehicles.length,
      inUse,
      unavailable,
      ready: ready.length,
    },
  };
}

export interface QuickDateItem {
  ymd: string;
  dayShort: string;
  dayNum: string;
  relativeLabel: string | null;
  isToday: boolean;
  isSelected: boolean;
}

function getRelativeDayLabel(ymd: string, todayYmd: string): string | null {
  if (ymd === todayYmd) return "Hari Ini";
  if (ymd === shiftDateOnly(todayYmd, 1)) return "Besok";
  if (ymd === shiftDateOnly(todayYmd, -1)) return "Kemarin";
  return null;
}

export function buildQuickDateStrip(
  selectedYmd: string,
  todayYmd: string
): QuickDateItem[] {
  const anchorStart = shiftDateOnly(todayYmd, -1);
  const anchorEnd = shiftDateOnly(todayYmd, 5);
  const inAnchorWindow =
    selectedYmd >= anchorStart && selectedYmd <= anchorEnd;
  const windowStart = inAnchorWindow
    ? anchorStart
    : shiftDateOnly(selectedYmd, -2);

  const items: QuickDateItem[] = [];
  for (let idx = 0; idx < 7; idx += 1) {
    const ymd = shiftDateOnly(windowStart, idx);
    items.push({
      ymd,
      dayShort: formatDateId(ymd, "EEE"),
      dayNum: formatDateId(ymd, "d"),
      relativeLabel: getRelativeDayLabel(ymd, todayYmd),
      isToday: ymd === todayYmd,
      isSelected: ymd === selectedYmd,
    });
  }
  return items;
}
