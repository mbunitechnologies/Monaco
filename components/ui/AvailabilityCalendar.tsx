"use client";

import { useMemo, useState } from "react";
import { addDays, parseDay, toDayString, todayDay, diffDays } from "@/lib/dates";
import type { BookedRange } from "@/lib/types";

/*
 * AvailabilityCalendar — lightweight two-month range picker.
 * Days inside a booked range are disabled (check-out day itself stays
 * bookable, matching the half-open [checkIn, checkOut) server rule).
 */

const WEEKDAYS = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"];
const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

function isSameDay(a: Date | null, b: Date): boolean {
  return a !== null && a.getTime() === b.getTime();
}

/** Build a 6-row grid (Mon-start) for the given month. */
function monthGrid(year: number, month: number): (Date | null)[] {
  const first = new Date(Date.UTC(year, month, 1));
  const lead = (first.getUTCDay() + 6) % 7;
  const daysInMonth = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  const cells: (Date | null)[] = Array.from({ length: lead }, () => null);
  for (let d = 1; d <= daysInMonth; d++) {
    cells.push(new Date(Date.UTC(year, month, d)));
  }
  while (cells.length % 7 !== 0) cells.push(null);
  return cells;
}

type Props = {
  bookedRanges: BookedRange[];
  checkIn: string | null;
  checkOut: string | null;
  onChange: (checkIn: string | null, checkOut: string | null) => void;
};

export default function AvailabilityCalendar({
  bookedRanges,
  checkIn,
  checkOut,
  onChange,
}: Props) {
  const today = useMemo(() => todayDay(), []);
  const maxDate = useMemo(() => addDays(today, 330), [today]);
  const [monthCursor, setMonthCursor] = useState(() => {
    const t = todayDay();
    return { year: t.getUTCFullYear(), month: t.getUTCMonth() };
  });
  const [hovered, setHovered] = useState<Date | null>(null);

  const bookedDays = useMemo(() => {
    const set = new Set<string>();
    for (const range of bookedRanges) {
      const start = parseDay(range.checkIn);
      const end = parseDay(range.checkOut);
      for (let d = start.getTime(); d < end.getTime(); d += 86_400_000) {
        set.add(toDayString(new Date(d)));
      }
    }
    return set;
  }, [bookedRanges]);

  const checkInDate = checkIn ? parseDay(checkIn) : null;
  const checkOutDate = checkOut ? parseDay(checkOut) : null;

  const monthStart = new Date(Date.UTC(monthCursor.year, monthCursor.month, 1));
  const nextMonthStart = new Date(Date.UTC(monthCursor.year, monthCursor.month + 1, 1));
  const canGoBack =
    monthStart.getTime() >
    new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), 1)).getTime();
  const canGoForward = nextMonthStart.getTime() < maxDate.getTime();

  const handleDayClick = (day: Date) => {
    if (!checkIn || (checkIn && checkOut)) {
      onChange(toDayString(day), null);
      return;
    }
    if (day.getTime() <= (checkInDate as Date).getTime()) {
      onChange(toDayString(day), null);
      return;
    }
    for (let d = (checkInDate as Date).getTime(); d < day.getTime(); d += 86_400_000) {
      if (bookedDays.has(toDayString(new Date(d)))) {
        onChange(toDayString(day), null);
        return;
      }
    }
    onChange(checkIn as string, toDayString(day));
  };

  const rangePreviewEnd =
    hovered && checkInDate && !checkOutDate && hovered.getTime() > checkInDate.getTime()
      ? hovered
      : null;

  const inSelectedRange = (day: Date): boolean => {
    if (checkInDate && checkOutDate) {
      return day.getTime() > checkInDate.getTime() && day.getTime() < checkOutDate.getTime();
    }
    if (checkInDate && rangePreviewEnd) {
      return day.getTime() > checkInDate.getTime() && day.getTime() < rangePreviewEnd.getTime();
    }
    return false;
  };

  const nights =
    checkInDate && checkOutDate ? diffDays(checkInDate, checkOutDate) : 0;

  const renderMonth = (start: Date) => {
    const cells = monthGrid(start.getUTCFullYear(), start.getUTCMonth());
    return (
      <div className="min-w-0 flex-1" key={`${start.getUTCFullYear()}-${start.getUTCMonth()}`}>
        <p className="mb-2 text-center text-[11px] font-medium uppercase tracking-[0.18em] text-[#5a6b66]">
          {MONTHS[start.getUTCMonth()]} {start.getUTCFullYear()}
        </p>
        <div className="grid grid-cols-7 gap-y-0.5">
          {WEEKDAYS.map((w) => (
            <span
              key={w}
              className="pb-1 text-center text-[10px] uppercase tracking-wider text-[#5a6b66]/70"
            >
              {w}
            </span>
          ))}
          {cells.map((day, i) => {
            if (!day) return <span key={`e-${i}`} />;
            const dayStr = toDayString(day);
            const past = day.getTime() < today.getTime();
            const tooFar = day.getTime() > maxDate.getTime();
            const booked = bookedDays.has(dayStr);
            const disabled = past || tooFar || booked;
            const isCheckIn = isSameDay(checkInDate, day);
            const isCheckOut = isSameDay(checkOutDate, day);
            const inRange = inSelectedRange(day);
            const isToday = day.getTime() === today.getTime();

            return (
              <button
                key={dayStr}
                type="button"
                disabled={disabled}
                onClick={() => handleDayClick(day)}
                onMouseEnter={() => setHovered(day)}
                onMouseLeave={() => setHovered(null)}
                className={[
                  "mx-auto flex h-8 w-8 items-center justify-center rounded-full text-[12px] tabular-nums transition-colors duration-150",
                  disabled
                    ? booked
                      ? "cursor-not-allowed text-[#5a6b66]/40 line-through decoration-[#5a6b66]/30"
                      : "cursor-not-allowed text-[#5a6b66]/35"
                    : "cursor-pointer text-[#1a2e2b] hover:bg-[#75846d]/15",
                  inRange ? "rounded-none bg-[#c9a86c]/16 text-[#1a2e2b]" : "",
                  (isCheckIn || isCheckOut) &&
                    "rounded-full bg-[#c9a86c] font-medium text-white hover:bg-[#c9a86c]",
                  !disabled &&
                    isToday &&
                    !isCheckIn &&
                    !isCheckOut &&
                    "ring-1 ring-inset ring-[#c9a86c]/60",
                ].join(" ")}
              >
                {day.getUTCDate()}
              </button>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <div>
      <div className="mb-3 flex items-center justify-between">
        <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#1a2e2b]/80">
          Availability
        </p>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() =>
              setMonthCursor((c) => ({
                year: c.month === 0 ? c.year - 1 : c.year,
                month: c.month === 0 ? 11 : c.month - 1,
              }))
            }
            disabled={!canGoBack}
            aria-label="Previous month"
            className="flex h-7 w-7 items-center justify-center rounded-full border border-[#1a2e2b]/12 text-[#1a2e2b]/70 transition hover:border-[#75846d]/50 hover:text-[#1a2e2b] disabled:cursor-not-allowed disabled:opacity-30"
          >
            ‹
          </button>
          <button
            type="button"
            onClick={() =>
              setMonthCursor((c) => ({
                year: c.month === 11 ? c.year + 1 : c.year,
                month: c.month === 11 ? 0 : c.month + 1,
              }))
            }
            disabled={!canGoForward}
            aria-label="Next month"
            className="flex h-7 w-7 items-center justify-center rounded-full border border-[#1a2e2b]/12 text-[#1a2e2b]/70 transition hover:border-[#75846d]/50 hover:text-[#1a2e2b] disabled:cursor-not-allowed disabled:opacity-30"
          >
            ›
          </button>
        </div>
      </div>

      <div className="flex gap-4 sm:gap-6">{renderMonth(monthStart)}</div>

      <div className="mt-3 flex items-center justify-between border-t border-[#1a2e2b]/10 pt-3">
        <p className="text-xs text-[#5a6b66]">
          {checkIn && checkOut
            ? `${nights} night${nights === 1 ? "" : "s"} selected`
            : checkIn
              ? "Now select a check-out day"
              : "Select your check-in day"}
        </p>
        {(checkIn || checkOut) && (
          <button
            type="button"
            onClick={() => onChange(null, null)}
            className="text-[11px] uppercase tracking-[0.14em] text-[#5a6b66] underline decoration-[#5a6b66]/30 underline-offset-4 transition hover:text-[#1a2e2b]"
          >
            Clear
          </button>
        )}
      </div>
    </div>
  );
}
