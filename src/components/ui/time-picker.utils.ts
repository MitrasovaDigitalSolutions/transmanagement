import { TZDate } from "@date-fns/tz";
import { format } from "date-fns";
import { JAKARTA_TIMEZONE } from "@/utils/date";

export type MinuteStep = 1 | 5 | 10 | 15 | 30;

export interface TimeParts {
  hour: string;
  minute: string;
}

export const HOUR_OPTIONS: readonly string[] = Array.from(
  { length: 24 },
  (_, index) => String(index).padStart(2, "0")
);

export function parseTimeValue(
  value: string | null | undefined
): TimeParts | null {
  if (!value) {
    return null;
  }
  const trimmed = value.trim();
  const match = /^([01]\d|2[0-3]):([0-5]\d)(?::[0-5]\d)?$/.exec(trimmed);
  if (!match) {
    return null;
  }
  const hour = match.at(1);
  const minute = match.at(2);
  if (!hour || !minute) {
    return null;
  }
  return { hour, minute };
}

export function formatTimeParts(hour: string, minute: string): string {
  return `${hour}:${minute}`;
}

export function getMinuteOptions(
  step: MinuteStep,
  selectedMinute?: string
): string[] {
  const options = new Set<string>();
  for (let m = 0; m < 60; m += step) {
    options.add(String(m).padStart(2, "0"));
  }
  if (selectedMinute && /^[0-5]\d$/.test(selectedMinute)) {
    options.add(selectedMinute);
  }
  return Array.from(options).sort((a, b) => a.localeCompare(b));
}

export function parseManualTimeInput(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) {
    return null;
  }

  let hourStr: string | undefined;
  let minuteStr: string | undefined;

  const sepMatch = /^(\d{1,2})[:.](\d{1,2})$/.exec(trimmed);
  if (sepMatch) {
    hourStr = sepMatch.at(1);
    minuteStr = sepMatch.at(2);
  } else if (/^\d{3,4}$/.test(trimmed)) {
    const splitAt = trimmed.length === 3 ? 1 : 2;
    hourStr = trimmed.slice(0, splitAt);
    minuteStr = trimmed.slice(splitAt);
  }

  if (!hourStr || !minuteStr) {
    return null;
  }

  const hour = Number(hourStr);
  const minute = Number(minuteStr);
  if (
    !Number.isInteger(hour) ||
    !Number.isInteger(minute) ||
    hour < 0 ||
    hour > 23 ||
    minute < 0 ||
    minute > 59
  ) {
    return null;
  }

  return `${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`;
}

export function getCurrentJakartaTime(): string {
  const now = new TZDate(new Date(), JAKARTA_TIMEZONE);
  return format(now, "HH:mm");
}
