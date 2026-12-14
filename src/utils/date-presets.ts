import { shiftDateOnly, shiftMonth, todayJakarta } from "@/utils/date";

export type DatePresetKey =
  | "this_month"
  | "last_30_days"
  | "last_month"
  | "this_year";

export interface DatePresetOption {
  key: DatePresetKey;
  label: string;
}

export const DATE_PRESETS: readonly DatePresetOption[] = [
  { key: "this_month", label: "Bulan Ini" },
  { key: "last_30_days", label: "30 Hari" },
  { key: "last_month", label: "Bulan Lalu" },
  { key: "this_year", label: "Tahun Ini" },
];

function daysInMonthYmd(ym: string): number {
  const [yStr, mStr] = ym.split("-");
  return new Date(Number(yStr), Number(mStr), 0).getDate();
}

/** Computes Indonesian calendar YYYY-MM-DD range for standard analytics & report presets. */
export function buildDatePresetRange(
  preset: DatePresetKey,
  today = todayJakarta()
): { from: string; to: string; granularity: "day" | "month" } {
  const currentYm = today.slice(0, 7);
  if (preset === "last_30_days") {
    return { from: shiftDateOnly(today, -29), to: today, granularity: "day" };
  }
  if (preset === "last_month") {
    const prevYm = shiftMonth(currentYm, -1);
    const lastDay = String(daysInMonthYmd(prevYm)).padStart(2, "0");
    return { from: `${prevYm}-01`, to: `${prevYm}-${lastDay}`, granularity: "day" };
  }
  if (preset === "this_year") {
    const year = today.slice(0, 4);
    return { from: `${year}-01-01`, to: `${year}-12-31`, granularity: "month" };
  }
  const lastDay = String(daysInMonthYmd(currentYm)).padStart(2, "0");
  return { from: `${currentYm}-01`, to: `${currentYm}-${lastDay}`, granularity: "day" };
}
