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
