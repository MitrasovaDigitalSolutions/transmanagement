import type { OptionItem } from "@/components/ui/input-option";
import { derivePublicVehicleTypesFromVehicles } from "@/features/public-schedules/utils/public-schedule-helpers";
import type {
  PublicScheduleItem,
  PublicScheduleMeta,
  PublicVehicle,
} from "@/types/domain.types";
import {
  buildMonthGrid,
  type CalendarGridDay,
  currentMonthJakarta,
  monthRange,
} from "@/utils/date";

export type PublicViewTab = "availability" | "calendar";

export interface PublicUrlState {
  tab: PublicViewTab;
  from: string;
  to: string;
  ym: string;
  vehicleId: string;
  typeId: string;
}

interface PublicSchedulesApiPayload {
  success?: boolean;
  data?: PublicScheduleItem[];
  meta?: PublicScheduleMeta;
  message?: string;
}

const YMD_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const YM_PATTERN = /^\d{4}-\d{2}$/;

function readParam(val: string | string[] | undefined): string {
  return typeof val === "string" ? val : "";
}

export function parsePublicPageParams(
  params: Record<string, string | string[] | undefined>
): PublicUrlState {
  const tab: PublicViewTab =
    readParam(params.tab) === "calendar" ? "calendar" : "availability";

  const rawFrom = readParam(params.from) || readParam(params.date);
  const from = YMD_PATTERN.test(rawFrom) ? rawFrom : "";

  const rawTo = readParam(params.to);
  let to = "";
  if (from) {
    to = YMD_PATTERN.test(rawTo) && rawTo >= from ? rawTo : from;
  }

  const rawMonth = readParam(params.month);
  const ym = YM_PATTERN.test(rawMonth) ? rawMonth : currentMonthJakarta();

  return {
    tab,
    from,
    to,
    ym,
    vehicleId: readParam(params.vehicle),
    typeId: readParam(params.type),
  };
}

export function buildPublicQueryString(state: PublicUrlState): string {
  const params = new URLSearchParams();
  if (state.tab === "calendar") {
    params.set("tab", "calendar");
    params.set("month", state.ym);
  } else if (state.from) {
    params.set("from", state.from);
    params.set("to", state.to || state.from);
  }
  if (state.typeId) params.set("type", state.typeId);
  if (state.vehicleId) params.set("vehicle", state.vehicleId);
  return params.toString();
}

export function syncPublicBrowserUrl(state: PublicUrlState): void {
  if (typeof window === "undefined") return;
  const qs = buildPublicQueryString(state);
  const nextUrl = qs
    ? `${window.location.pathname}?${qs}`
    : window.location.pathname;
  window.history.replaceState(null, "", nextUrl);
}

export function buildPublicTypeOptions(vehicles: PublicVehicle[]): OptionItem[] {
  return [
    { value: "", label: "Semua Tipe Armada" },
    ...derivePublicVehicleTypesFromVehicles(vehicles).map((t) => ({
      value: String(t.id),
      label: t.name,
    })),
  ];
}

export function buildPublicVehicleOptions(
  vehicles: PublicVehicle[]
): OptionItem[] {
  return [
    { value: "", label: "Semua Armada" },
    ...vehicles.map((v) => ({
      value: String(v.id),
      label: `${v.name} (${v.seat_capacity} kursi)`,
      description: `${v.code} · ${v.plate_number}`,
    })),
  ];
}

export async function fetchPublicSchedulesClient(
  params: Record<string, string>
): Promise<{ data: PublicScheduleItem[]; meta: PublicScheduleMeta }> {
  const qs = new URLSearchParams(params).toString();
  const response = await fetch(`/api/public/schedules?${qs}`);
  const json = (await response.json()) as PublicSchedulesApiPayload;
  if (!response.ok || json.success === false || !json.data || !json.meta) {
    throw new Error(
      json.message ?? "Gagal memuat jadwal keberangkatan dari server."
    );
  }
  return { data: json.data, meta: json.meta };
}

export function resolvePublicFetchWindow(
  tab: PublicViewTab,
  ym: string,
  submittedRange: { from: string; to: string } | null
): Record<string, string> | null {
  if (tab === "calendar") {
    const r = monthRange(ym);
    return { from: r.from, to: r.to };
  }
  return submittedRange
    ? { from: submittedRange.from, to: submittedRange.to }
    : null;
}

export function getMonthGridDays(ym: string): CalendarGridDay[] {
  return buildMonthGrid(ym);
}
