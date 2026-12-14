"use client";

import { useMemo, useRef, useState, type KeyboardEvent } from "react";
import { CalendarDays, ChevronLeft, ChevronRight } from "lucide-react";
import {
  addDaysToDhakaDateKey,
  daysBetweenDateKeys,
  dhakaHour,
  formatDateKeyMonth,
  formatDateKeyWeekday,
  formatDhakaDate,
  formatDhakaTime,
  toDhakaDateKey
} from "@/lib/datetime/dhaka";
import { cn } from "@/lib/utils";
import type { AvailabilitySlot } from "@/types/api";

export type AvailabilityPickerProps = {
  doctorId: string;
  slots: AvailabilitySlot[];
  from: string;
  to: string;
  selectedSlotId: string | null;
  onSelectSlot: (slotId: string) => void;
};

/**
 * The availability API does not expose a slot id. Use the same canonical key
 * the booking API uses to claim a slot atomically, URL-encoded in the route.
 */
export function buildSlotId(doctorId: string, slot: AvailabilitySlot): string {
  return `${doctorId}:${slot.startAt}/${slot.endAt}`;
}

type SlotItem = AvailabilitySlot & {
  slotId: string;
  dateKey: string;
  timeLabel: string;
  hour: number;
};

const SLOT_GROUPS = [
  { key: "morning", label: "Morning", matches: (hour: number) => hour < 12 },
  { key: "afternoon", label: "Afternoon", matches: (hour: number) => hour >= 12 && hour < 17 },
  { key: "evening", label: "Evening", matches: (hour: number) => hour >= 17 }
] as const;

function shiftMonth(monthKey: string, delta: number): string {
  const [year, month] = monthKey.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1 + delta, 1));
  return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}`;
}

export function AvailabilityPicker({
  doctorId,
  slots,
  from,
  to,
  selectedSlotId,
  onSelectSlot
}: AvailabilityPickerProps) {
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [calendarMonth, setCalendarMonth] = useState<string | null>(null);
  const slotButtons = useRef(new Map<string, HTMLButtonElement>());

  const days = useMemo(() => {
    const count = Math.max(0, daysBetweenDateKeys(from, to));
    return Array.from({ length: count + 1 }, (_, index) => addDaysToDhakaDateKey(from, index));
  }, [from, to]);

  const items = useMemo<SlotItem[]>(
    () =>
      slots.map((slot) => ({
        ...slot,
        slotId: buildSlotId(doctorId, slot),
        dateKey: toDhakaDateKey(slot.startAt),
        timeLabel: formatDhakaTime(slot.startAt),
        hour: dhakaHour(slot.startAt)
      })),
    [doctorId, slots]
  );

  const slotsByDate = useMemo(() => {
    const map = new Map<string, SlotItem[]>();
    for (const item of items) {
      const list = map.get(item.dateKey) ?? [];
      list.push(item);
      map.set(item.dateKey, list);
    }
    return map;
  }, [items]);

  const activeDate =
    selectedDate ?? days.find((day) => slotsByDate.has(day)) ?? days[0] ?? from;
  const activeMonth = calendarMonth ?? activeDate.slice(0, 7);
  const daySlots = slotsByDate.get(activeDate) ?? [];

  function chooseDate(dateKey: string) {
    setSelectedDate(dateKey);
    setCalendarMonth(dateKey.slice(0, 7));
  }

  const [year, month] = activeMonth.split("-").map(Number);
  const leadingBlanks = new Date(Date.UTC(year, month - 1, 1)).getUTCDay();
  const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const cells: Array<string | null> = [
    ...Array.from({ length: leadingBlanks }, () => null),
    ...Array.from({ length: daysInMonth }, (_, index) =>
      `${activeMonth}-${String(index + 1).padStart(2, "0")}`
    )
  ];

  const minMonth = from.slice(0, 7);
  const maxMonth = to.slice(0, 7);

  function handleSlotKeys(event: KeyboardEvent<HTMLDivElement>) {
    const focused = document.activeElement as HTMLElement | null;
    const focusedId = focused?.dataset.slotId;
    if (!focusedId) {
      return;
    }

    const currentIndex = daySlots.findIndex((slot) => slot.slotId === focusedId);
    if (currentIndex < 0) {
      return;
    }

    let nextIndex = currentIndex;
    if (event.key === "ArrowRight" || event.key === "ArrowDown") {
      nextIndex = currentIndex + 1;
    } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
      nextIndex = currentIndex - 1;
    } else if (event.key === "Home") {
      nextIndex = 0;
    } else if (event.key === "End") {
      nextIndex = daySlots.length - 1;
    } else {
      return;
    }

    event.preventDefault();
    const next = daySlots[Math.max(0, Math.min(daySlots.length - 1, nextIndex))];
    if (next) {
      slotButtons.current.get(next.slotId)?.focus();
    }
  }

  return (
    <section aria-labelledby="availability-heading" className="rounded-xl border bg-card p-4 sm:p-6">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 id="availability-heading" className="text-lg font-semibold">
          Available appointments
        </h2>
        <p className="text-xs text-muted-foreground">Times shown in Asia/Dhaka (GMT+6)</p>
      </div>

      <p aria-live="polite" className="mt-1 text-sm text-muted-foreground">
        {daySlots.length > 0
          ? `${daySlots.length} ${daySlots.length === 1 ? "slot" : "slots"} on ${formatDhakaDate(activeDate)}`
          : `No slots on ${formatDhakaDate(activeDate)}`}
      </p>

      {/* Mobile: horizontal date strip. */}
      <div className="mt-4 flex gap-2 overflow-x-auto pb-2 lg:hidden">
        {days.map((day) => {
          const count = slotsByDate.get(day)?.length ?? 0;
          const isActive = day === activeDate;
          return (
            <button
              key={day}
              type="button"
              disabled={count === 0}
              aria-pressed={isActive}
              aria-label={`${formatDateKeyWeekday(day)} ${formatDhakaDate(day)}, ${count} ${count === 1 ? "slot" : "slots"}`}
              onClick={() => chooseDate(day)}
              className={cn(
                "flex min-w-16 shrink-0 flex-col items-center rounded-lg border px-3 py-2 text-sm transition focus-visible:ring-2 focus-visible:ring-[var(--color-brand-600)] focus-visible:ring-offset-2",
                isActive
                  ? "border-[var(--color-brand-600)] bg-[var(--color-brand-50)] text-[var(--color-brand-700)]"
                  : "border-[var(--color-border-default)] bg-card",
                count === 0 && "cursor-not-allowed opacity-50"
              )}
            >
              <span className="text-[11px] uppercase tracking-wide">{formatDateKeyWeekday(day)}</span>
              <span className="font-semibold">{Number.parseInt(day.slice(8, 10), 10)}</span>
              <span className="text-[11px] text-muted-foreground">{count}</span>
            </button>
          );
        })}
      </div>

      <div className="mt-4 grid gap-6 lg:grid-cols-[260px_minmax(0,1fr)]">
        {/* Desktop: month calendar. */}
        <div className="hidden lg:block">
          <div className="flex items-center justify-between">
            <button
              type="button"
              aria-label="Previous month"
              disabled={shiftMonth(activeMonth, -1) < minMonth}
              onClick={() => setCalendarMonth(shiftMonth(activeMonth, -1))}
              className="flex size-8 items-center justify-center rounded-md border border-[var(--color-border-default)] transition hover:bg-[var(--color-bg-subtle)] focus-visible:ring-2 focus-visible:ring-[var(--color-brand-600)] disabled:opacity-40"
            >
              <ChevronLeft className="size-4" aria-hidden="true" />
            </button>
            <p className="text-sm font-medium">{formatDateKeyMonth(`${activeMonth}-01`)}</p>
            <button
              type="button"
              aria-label="Next month"
              disabled={shiftMonth(activeMonth, 1) > maxMonth}
              onClick={() => setCalendarMonth(shiftMonth(activeMonth, 1))}
              className="flex size-8 items-center justify-center rounded-md border border-[var(--color-border-default)] transition hover:bg-[var(--color-bg-subtle)] focus-visible:ring-2 focus-visible:ring-[var(--color-brand-600)] disabled:opacity-40"
            >
              <ChevronRight className="size-4" aria-hidden="true" />
            </button>
          </div>

          <div className="mt-3 grid grid-cols-7 gap-1 text-center text-[11px] text-muted-foreground">
            {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((label) => (
              <span key={label}>{label}</span>
            ))}
          </div>
          <div className="mt-1 grid grid-cols-7 gap-1">
            {cells.map((cell, index) => {
              if (cell === null) {
                return <span key={`blank-${index}`} aria-hidden="true" />;
              }
              const count = slotsByDate.get(cell)?.length ?? 0;
              const isActive = cell === activeDate;
              return (
                <button
                  key={cell}
                  type="button"
                  disabled={count === 0}
                  aria-pressed={isActive}
                  aria-label={`${formatDhakaDate(cell)}, ${count} ${count === 1 ? "slot" : "slots"}`}
                  onClick={() => chooseDate(cell)}
                  className={cn(
                    "flex size-9 items-center justify-center rounded-md text-sm transition focus-visible:ring-2 focus-visible:ring-[var(--color-brand-600)] focus-visible:ring-offset-2",
                    isActive
                      ? "bg-[var(--color-brand-600)] text-white"
                      : count > 0
                        ? "bg-[var(--color-brand-50)] text-[var(--color-brand-700)]"
                        : "text-muted-foreground",
                    count === 0 && "cursor-not-allowed opacity-40"
                  )}
                >
                  {Number.parseInt(cell.slice(8, 10), 10)}
                </button>
              );
            })}
          </div>
          <p className="mt-3 flex items-start gap-2 text-xs text-muted-foreground">
            <CalendarDays className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
            Select a day to see its times.
          </p>
        </div>

        {/* Slot list. */}
        <div>
          {daySlots.length === 0 ? (
            <div className="rounded-lg border border-dashed p-6 text-center text-sm text-muted-foreground">
              No appointments on this day. Choose another date.
            </div>
          ) : (
            <div onKeyDown={handleSlotKeys} className="space-y-5">
              {SLOT_GROUPS.map((group) => {
                const groupSlots = daySlots.filter((slot) => group.matches(slot.hour));
                if (groupSlots.length === 0) {
                  return null;
                }
                return (
                  <div key={group.key}>
                    <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                      {group.label}
                    </h3>
                    <div className="grid gap-2 sm:grid-cols-2">
                      {groupSlots.map((slot) => {
                        const isSelected = slot.slotId === selectedSlotId;
                        const modeLabel =
                          slot.bookingMode === "instant" ? "Instant" : "Approval";
                        return (
                          <button
                            key={slot.slotId}
                            type="button"
                            data-slot-id={slot.slotId}
                            ref={(element) => {
                              if (element) {
                                slotButtons.current.set(slot.slotId, element);
                              } else {
                                slotButtons.current.delete(slot.slotId);
                              }
                            }}
                            aria-pressed={isSelected}
                            aria-label={`${formatDhakaDate(slot.dateKey)}, ${slot.timeLabel}, ${modeLabel}${isSelected ? ", selected" : ""}`}
                            onClick={() => onSelectSlot(slot.slotId)}
                            className={cn(
                              "flex min-h-11 w-full items-center justify-between gap-2 rounded-lg border px-3 py-2 text-left text-sm transition focus-visible:ring-2 focus-visible:ring-[var(--color-brand-600)] focus-visible:ring-offset-2",
                              isSelected
                                ? "border-2 border-[var(--color-brand-600)] bg-[var(--color-brand-50)] text-[var(--color-brand-700)]"
                                : "border-[var(--color-border-default)] bg-[var(--color-bg-surface)] hover:border-[var(--color-brand-500)]"
                            )}
                          >
                            <span className="font-medium">{slot.timeLabel}</span>
                            <span className="text-xs text-muted-foreground">
                              {modeLabel}
                              {isSelected ? <span className="sr-only">, selected</span> : null}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 border-t pt-4 text-xs text-muted-foreground">
            <span className="flex items-center gap-2">
              <span className="size-3 rounded border border-[var(--color-border-default)] bg-[var(--color-bg-surface)]" />
              Available
            </span>
            <span className="flex items-center gap-2">
              <span className="size-3 rounded border border-[var(--color-brand-600)] bg-[var(--color-brand-50)]" />
              Requires approval
            </span>
            <span className="flex items-center gap-2">
              <span className="size-3 rounded bg-[var(--color-bg-subtle)]" />
              Unavailable
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
