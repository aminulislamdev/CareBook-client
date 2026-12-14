export const DHAKA_TIME_ZONE = "Asia/Dhaka";

const dateTimeFormatter = new Intl.DateTimeFormat("en-BD", {
  timeZone: DHAKA_TIME_ZONE,
  dateStyle: "medium",
  timeStyle: "short"
});

const dateFormatter = new Intl.DateTimeFormat("en-BD", {
  timeZone: DHAKA_TIME_ZONE,
  dateStyle: "medium"
});

const dateKeyFormatter = new Intl.DateTimeFormat("en-CA", {
  timeZone: DHAKA_TIME_ZONE,
  year: "numeric",
  month: "2-digit",
  day: "2-digit"
});

function toDate(value: Date | string): Date {
  const date = value instanceof Date ? value : new Date(value);

  if (Number.isNaN(date.getTime())) {
    throw new Error(`Invalid date value: ${String(value)}`);
  }

  return date;
}

/** "7 Dec 2026, 4:30 pm" in Asia/Dhaka. */
export function formatDhakaDateTime(value: Date | string): string {
  return dateTimeFormatter.format(toDate(value));
}

/** "7 Dec 2026" in Asia/Dhaka. */
export function formatDhakaDate(value: Date | string): string {
  return dateFormatter.format(toDate(value));
}

/** "2026-12-07" for the Asia/Dhaka calendar day. */
export function toDhakaDateKey(value: Date | string): string {
  return dateKeyFormatter.format(toDate(value));
}

const timeFormatter = new Intl.DateTimeFormat("en-BD", {
  timeZone: DHAKA_TIME_ZONE,
  hour: "numeric",
  minute: "2-digit",
  hour12: true
});

const hourFormatter = new Intl.DateTimeFormat("en-GB", {
  timeZone: DHAKA_TIME_ZONE,
  hour: "2-digit",
  hour12: false
});

const weekdayFormatter = new Intl.DateTimeFormat("en-BD", {
  timeZone: "UTC",
  weekday: "short"
});

const monthFormatter = new Intl.DateTimeFormat("en-BD", {
  timeZone: "UTC",
  month: "long",
  year: "numeric"
});

function dateKeyToUtcDate(dateKey: string): Date {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateKey)) {
    throw new Error(`Invalid date key: ${dateKey}`);
  }
  return new Date(`${dateKey}T00:00:00Z`);
}

/** Adds days to a `YYYY-MM-DD` key without changing time zones (Dhaka dates are civil dates). */
export function addDaysToDhakaDateKey(dateKey: string, days: number): string {
  const date = dateKeyToUtcDate(dateKey);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

/** "Mon" for a `YYYY-MM-DD` key, as a civil (UTC-based) weekday. */
export function formatDateKeyWeekday(dateKey: string): string {
  return weekdayFormatter.format(dateKeyToUtcDate(dateKey));
}

/** "December 2026" for a `YYYY-MM-DD` key. */
export function formatDateKeyMonth(dateKey: string): string {
  return monthFormatter.format(dateKeyToUtcDate(dateKey));
}

/** "4:30 pm" in Asia/Dhaka. */
export function formatDhakaTime(value: Date | string): string {
  return timeFormatter.format(toDate(value));
}

/** Hour (0-23) in Asia/Dhaka, used to group slots into morning/afternoon/evening. */
export function dhakaHour(value: Date | string): number {
  const hour = hourFormatter.format(toDate(value));
  return hour === "24" ? 0 : Number.parseInt(hour, 10);
}

/** The number of days between two date keys (`to` minus `from`). */
export function daysBetweenDateKeys(from: string, to: string): number {
  const milliseconds = dateKeyToUtcDate(to).getTime() - dateKeyToUtcDate(from).getTime();
  return Math.round(milliseconds / 86_400_000);
}
