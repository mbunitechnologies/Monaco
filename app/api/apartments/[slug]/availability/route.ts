import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { isDayString, parseDay, toDayString, todayDay, addDays } from "@/lib/dates";
import type { AvailabilityResponse, BookedRange } from "@/lib/types";

export const dynamic = "force-dynamic";

/**
 * GET /api/apartments/[slug]/availability?from=YYYY-MM-DD&to=YYYY-MM-DD
 *
 * Returns the booked ranges (status pending or confirmed) that intersect
 * the requested window — defaults to today → +180 days.
 * Ranges are half-open: [checkIn, checkOut) — the check-out day itself
 * is bookable by the next guest.
 */
export async function GET(
  request: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;
  const url = new URL(request.url);
  const fromParam = url.searchParams.get("from");
  const toParam = url.searchParams.get("to");

  if (fromParam && !isDayString(fromParam)) {
    return NextResponse.json(
      { error: "Invalid 'from' — expected YYYY-MM-DD" },
      { status: 400 }
    );
  }
  if (toParam && !isDayString(toParam)) {
    return NextResponse.json(
      { error: "Invalid 'to' — expected YYYY-MM-DD" },
      { status: 400 }
    );
  }

  const from = fromParam ? parseDay(fromParam) : todayDay();
  const to = toParam ? parseDay(toParam) : addDays(from, 180);

  if (to.getTime() <= from.getTime()) {
    return NextResponse.json(
      { error: "'to' must be after 'from'" },
      { status: 400 }
    );
  }

  const apartment = await db.apartment.findUnique({ where: { slug } });
  if (!apartment) {
    return NextResponse.json({ error: "Residence not found" }, { status: 404 });
  }

  const bookings = await db.booking.findMany({
    where: {
      apartmentId: apartment.id,
      status: { in: ["pending", "confirmed"] },
      checkOut: { gt: from },
      checkIn: { lt: to },
    },
    orderBy: { checkIn: "asc" },
    select: { checkIn: true, checkOut: true },
  });

  const bookedRanges: BookedRange[] = bookings.map((b) => ({
    checkIn: toDayString(b.checkIn),
    checkOut: toDayString(b.checkOut),
  }));

  const payload: AvailabilityResponse = {
    slug,
    from: toDayString(from),
    to: toDayString(to),
    bookedRanges,
  };

  return NextResponse.json(payload);
}
