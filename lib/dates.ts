/*
 * Small UTC "day" helpers shared by the availability calendar and API routes.
 * A booking day is represented as a 'YYYY-MM-DD' string and internally as a
 * Date at UTC midnight — consistent on both client and server.
 */

export const DAY_MS = 86_400_000;

const DAY_RE = /^\d{4}-\d{2}-\d{2}$/;

export function isDayString(value: unknown): value is string {
  if (typeof value !== "string" || !DAY_RE.test(value)) return false;
  const d = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(d.getTime());
}

/** 'YYYY-MM-DD' -> Date at UTC midnight */
export function parseDay(value: string): Date {
  return new Date(`${value}T00:00:00.000Z`);
}

/** Date -> 'YYYY-MM-DD' (UTC calendar day) */
export function toDayString(date: Date): string {
  return date.toISOString().slice(0, 10);
}

/** UTC midnight of "today" */
export function todayDay(): Date {
  const now = new Date();
  return new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate())
  );
}

export function addDays(date: Date, days: number): Date {
  return new Date(date.getTime() + days * DAY_MS);
}

export function diffDays(from: Date, to: Date): number {
  return Math.round((to.getTime() - from.getTime()) / DAY_MS);
}
