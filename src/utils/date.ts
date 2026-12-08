import { TZDate, tz } from "@date-fns/tz";
import {
  addDays,
  addMonths,
  differenceInCalendarDays,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  isValid,
  parse,
  startOfMonth,
  startOfWeek,
  subMonths,
} from "date-fns";
import { id as idLocale } from "date-fns/locale";

export const JAKARTA_TIMEZONE = "Asia/Jakarta";
const jakartaTz = tz(JAKARTA_TIMEZONE);

export type ExpiryState = "expired" | "soon" | "valid";

export function toDateOnly(iso: string | null | undefined): string {
  if (!iso) {
    return "";
  }
  return iso.trim().slice(0, 10);
}

export function toTime(value: string | null | undefined): string {
  if (!value) {
    return "";
  }
  return value.trim().slice(0, 5);
}

export function todayJakarta(): string {
  const now = new TZDate(new Date(), JAKARTA_TIMEZONE);
  return format(now, "yyyy-MM-dd");
}

export function currentMonthJakarta(): string {
  return todayJakarta().slice(0, 7);
}

export function parseDateOnly(ymd: string): Date | null {
  const normalized = toDateOnly(ymd);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(normalized)) {
    return null;
  }
  const parsed = parse(normalized, "yyyy-MM-dd", new Date());
  return isValid(parsed) ? parsed : null;
}

export function formatDateId(
  isoOrYmd: string | null | undefined,
  pattern = "d MMM yyyy"
): string {
  if (!isoOrYmd) {
    return "—";
  }
  const parsed = parseDateOnly(isoOrYmd);
  if (!parsed) {
    return "—";
  }
  return format(parsed, pattern, { locale: idLocale });
}

export function formatDateFullId(isoOrYmd: string | null | undefined): string {
  return formatDateId(isoOrYmd, "EEEE, d MMMM yyyy");
}

export function formatMonthYearId(ym: string): string {
  const parsed = parseDateOnly(`${ym}-01`);
  if (!parsed) {
    return ym;
  }
  return format(parsed, "MMMM yyyy", { locale: idLocale });
}

export function shiftMonth(ym: string, delta: number): string {
  const parsed = parseDateOnly(`${ym}-01`) ?? new Date();
  const next = delta >= 0 ? addMonths(parsed, delta) : subMonths(parsed, -delta);
  return format(next, "yyyy-MM");
}

export function shiftDateOnly(ymd: string, deltaDays: number): string {
  const parsed = parseDateOnly(ymd);
  if (!parsed) {
    return todayJakarta();
  }
  return format(addDays(parsed, deltaDays), "yyyy-MM-dd");
}

export function monthRange(ym: string): { from: string; to: string } {
  const parsed = parseDateOnly(`${ym}-01`) ?? new Date();
  const start = startOfMonth(parsed);
  const end = endOfMonth(parsed);
  return {
    from: format(start, "yyyy-MM-dd"),
    to: format(end, "yyyy-MM-dd"),
  };
}

export function monthGridRange(ym: string): { from: string; to: string } {
  const parsed = parseDateOnly(`${ym}-01`) ?? new Date();
  const gridStart = startOfWeek(startOfMonth(parsed), { weekStartsOn: 1 });
  const gridEnd = endOfWeek(endOfMonth(parsed), { weekStartsOn: 1 });
  return {
    from: format(gridStart, "yyyy-MM-dd"),
    to: format(gridEnd, "yyyy-MM-dd"),
  };
}

export interface CalendarGridDay {
  ymd: string;
  dayNumber: number;
  inCurrentMonth: boolean;
  isToday: boolean;
}

export function buildMonthGrid(ym: string): CalendarGridDay[] {
  const monthDate = parseDateOnly(`${ym}-01`) ?? new Date();
  const monthStart = startOfMonth(monthDate);
  const monthEnd = endOfMonth(monthDate);
  const gridStart = startOfWeek(monthStart, { weekStartsOn: 1 });
  const gridEnd = endOfWeek(monthEnd, { weekStartsOn: 1 });
  const today = todayJakarta();

  const days = eachDayOfInterval({ start: gridStart, end: gridEnd });
  return days.map((day) => {
    const ymd = format(day, "yyyy-MM-dd");
    return {
      ymd,
      dayNumber: day.getDate(),
      inCurrentMonth: format(day, "yyyy-MM") === ym,
      isToday: ymd === today,
    };
  });
}

export function daysBetween(startYmd: string, endYmd: string): number {
  const start = parseDateOnly(startYmd);
  const end = parseDateOnly(endYmd);
  if (!start || !end) {
    return 0;
  }
  return differenceInCalendarDays(end, start) + 1;
}

export function getExpiryState(
  isoOrYmd: string | null | undefined,
  referenceYmd = todayJakarta()
): ExpiryState | null {
  const targetYmd = toDateOnly(isoOrYmd);
  if (!targetYmd) {
    return null;
  }
  const target = parseDateOnly(targetYmd);
  const ref = parseDateOnly(referenceYmd);
  if (!target || !ref) {
    return null;
  }
  const diffDays = differenceInCalendarDays(target, ref);
  if (diffDays < 0) {
    return "expired";
  }
  if (diffDays < 30) {
    return "soon";
  }
  return "valid";
}

export function getJakartaTimestampLabel(): string {
  return format(new Date(), "EEEE, d MMM yyyy", {
    locale: idLocale,
    in: jakartaTz,
  });
}
