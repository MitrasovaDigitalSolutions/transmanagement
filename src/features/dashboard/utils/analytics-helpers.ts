import type {
  AnalyticsGranularity,
  AnalyticsOverviewQuery,
} from "@/types/analytics.types";
import { formatDateId, shiftDateOnly, shiftMonth, todayJakarta } from "@/utils/date";

export type AnalyticsPresetKey =
  | "this_month"
  | "last_30_days"
  | "last_month"
  | "this_year";

export interface AnalyticsPresetOption {
  key: AnalyticsPresetKey;
  label: string;
}

export const ANALYTICS_PRESETS: readonly AnalyticsPresetOption[] = [
  { key: "this_month", label: "Bulan Ini" },
  { key: "last_30_days", label: "30 Hari" },
  { key: "last_month", label: "Bulan Lalu" },
  { key: "this_year", label: "Tahun Ini" },
];

function daysInMonthYmd(ym: string): number {
  const [yStr, mStr] = ym.split("-");
  const year = Number(yStr);
  const month = Number(mStr);
  return new Date(year, month, 0).getDate();
}

export function buildPresetQuery(
  preset: AnalyticsPresetKey,
  today = todayJakarta()
): Pick<AnalyticsOverviewQuery, "from" | "to" | "granularity"> {
  const currentYm = today.slice(0, 7);
  if (preset === "last_30_days") {
    return {
      from: shiftDateOnly(today, -29),
      to: today,
      granularity: "day",
    };
  }
  if (preset === "last_month") {
    const prevYm = shiftMonth(currentYm, -1);
    const lastDay = String(daysInMonthYmd(prevYm)).padStart(2, "0");
    return {
      from: `${prevYm}-01`,
      to: `${prevYm}-${lastDay}`,
      granularity: "day",
    };
  }
  if (preset === "this_year") {
    const year = today.slice(0, 4);
    return {
      from: `${year}-01-01`,
      to: `${year}-12-31`,
      granularity: "month",
    };
  }
  const lastDay = String(daysInMonthYmd(currentYm)).padStart(2, "0");
  return {
    from: `${currentYm}-01`,
    to: `${currentYm}-${lastDay}`,
    granularity: "day",
  };
}

export function formatAnalyticsPeriodLabel(from: string, to: string): string {
  if (!from || !to) return "Periode Aktif";
  if (from === to) return formatDateId(from, "d MMMM yyyy");
  return `${formatDateId(from, "d MMM")} – ${formatDateId(to, "d MMM yyyy")}`;
}

export function formatTrendBucketLabel(
  period: string,
  granularity: AnalyticsGranularity
): string {
  if (granularity === "month") {
    return formatDateId(`${period}-01`, "MMM");
  }
  if (granularity === "week") {
    const parts = period.split("-W");
    return parts[1] ? `M${parts[1]}` : period;
  }
  return formatDateId(period, "d/M");
}

export function formatCompactRupiah(amount: number): string {
  const abs = Math.abs(amount);
  if (abs >= 1_000_000_000) {
    return `Rp ${(amount / 1_000_000_000).toFixed(1).replace(/\.0$/, "")} M`;
  }
  if (abs >= 1_000_000) {
    return `Rp ${(amount / 1_000_000).toFixed(1).replace(/\.0$/, "")} Jt`;
  }
  if (abs >= 1_000) {
    return `Rp ${Math.round(amount / 1_000)} Rb`;
  }
  return `Rp ${amount}`;
}
