import { NextResponse } from "next/server";
import { randomBytes } from "node:crypto";
import { db } from "@/lib/db";
import { isDayString, parseDay, todayDay, addDays, diffDays } from "@/lib/dates";
import type { BookingResponse } from "@/lib/types";

export const dynamic = "force-dynamic";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const MAX_NIGHTS = 30;
const MAX_NIGHTS_FROM_NOW = 330;

function bookingReference(): string {
  return `MNC-${randomBytes(4).toString("base64url").toUpperCase().replace(/[^A-Z0-9]/g, "").padEnd(6, "X").slice(0, 6)}`;
}

type BookingRequest = {
  slug?: string;
  apartmentId?: string;
  checkIn?: string;
  checkOut?: string;
  guests?: number;
  guestName?: string;
  guestEmail?: string;
};

/**
 * POST /api/bookings — request a stay (booking-flow.md v1).
 *
 * Validates the request, checks for overlapping pending/confirmed
 * bookings and creates a Booking with status "pending". totalPrice is
 * stored at time of booking.
 */
export async function POST(request: Request) {
  let body: BookingRequest;
  try {
    body = (await request.json()) as BookingRequest;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const fieldErrors: Record<string, string> = {};

  /* ---------- resolve apartment ---------- */
  if (!body.slug && !body.apartmentId) {
    fieldErrors.slug = "Required";
  }
  const apartment = body.slug
    ? await db.apartment.findUnique({ where: { slug: body.slug } })
    : body.apartmentId
      ? await db.apartment.findUnique({ where: { id: body.apartmentId } })
      : null;

  if ((body.slug || body.apartmentId) && !apartment) {
    fieldErrors.slug = "Unknown residence";
  }

  /* ---------- dates ---------- */
  if (!body.checkIn || !isDayString(body.checkIn)) {
    fieldErrors.checkIn = "Expected YYYY-MM-DD";
  }
  if (!body.checkOut || !isDayString(body.checkOut)) {
    fieldErrors.checkOut = "Expected YYYY-MM-DD";
  }

  let checkInDate: Date | null = null;
  let checkOutDate: Date | null = null;
  let nights = 0;

  if (isDayString(body.checkIn)) checkInDate = parseDay(body.checkIn);
  if (isDayString(body.checkOut)) checkOutDate = parseDay(body.checkOut);

  if (checkInDate && checkOutDate) {
    const today = todayDay();
    if (checkInDate.getTime() < today.getTime()) {
      fieldErrors.checkIn = "Check-in cannot be in the past";
    } else if (checkInDate.getTime() > addDays(today, MAX_NIGHTS_FROM_NOW).getTime()) {
      fieldErrors.checkIn = `Check-in too far ahead (max ${MAX_NIGHTS_FROM_NOW} days)`;
    } else {
      nights = diffDays(checkInDate, checkOutDate);
      if (nights < 1) {
        fieldErrors.checkOut = "Check-out must be after check-in";
      } else if (nights > MAX_NIGHTS) {
        fieldErrors.checkOut = `Stays are limited to ${MAX_NIGHTS} nights`;
      }
    }
  }

  /* ---------- guests ---------- */
  const guests = Number(body.guests);
  if (!Number.isInteger(guests)) {
    fieldErrors.guests = "Expected an integer";
  } else if (apartment) {
    if (guests < 1) fieldErrors.guests = "At least 1 guest";
    else if (guests > apartment.maxGuests)
      fieldErrors.guests = `This residence hosts up to ${apartment.maxGuests} guests`;
  } else if (guests < 1 || guests > 16) {
    fieldErrors.guests = "Guests must be between 1 and 16";
  }

  /* ---------- guest info (minimal in v1: name + email) ---------- */
  const guestName = typeof body.guestName === "string" ? body.guestName.trim() : "";
  const guestEmail =
    typeof body.guestEmail === "string" ? body.guestEmail.trim().toLowerCase() : "";

  if (guestName.length < 2) fieldErrors.guestName = "Please provide your full name";
  if (!EMAIL_RE.test(guestEmail)) fieldErrors.guestEmail = "Please provide a valid email";

  if (Object.keys(fieldErrors).length > 0 || !apartment || !checkInDate || !checkOutDate) {
    return NextResponse.json(
      {
        error:
          Object.keys(fieldErrors).length > 0
            ? "Please review the highlighted fields"
            : "Invalid booking request",
        fieldErrors,
      },
      { status: 400 }
    );
  }

  /* ---------- double-booking check ----------
   * Half-open interval overlap: existing.checkIn < new.checkOut &&
   * existing.checkOut > new.checkIn. Never allow overlapping
   * pending/confirmed bookings (references/booking-flow.md).
   */
  const overlapping = await db.booking.findFirst({
    where: {
      apartmentId: apartment.id,
      status: { in: ["pending", "confirmed"] },
      checkIn: { lt: checkOutDate },
      checkOut: { gt: checkInDate },
    },
    select: { reference: true, checkIn: true },
  });

  if (overlapping) {
    return NextResponse.json(
      {
        error:
          "These dates have just been requested by another guest. Please choose a different range.",
        code: "DATE_UNAVAILABLE",
      },
      { status: 409 }
    );
  }

  /* ---------- create (status: pending) ---------- */
  const totalPrice = nights * apartment.pricePerNight;

  const booking = await db.booking.create({
    data: {
      reference: bookingReference(),
      apartmentId: apartment.id,
      checkIn: checkInDate,
      checkOut: checkOutDate,
      guests,
      totalPrice,
      status: "pending",
      guestName,
      guestEmail,
    },
  });

  const payload: BookingResponse = {
    reference: booking.reference,
    apartment: { name: apartment.name, slug: apartment.slug },
    checkIn: body.checkIn as string,
    checkOut: body.checkOut as string,
    nights,
    guests,
    totalPrice,
    guestName: booking.guestName,
    status: booking.status,
  };

  return NextResponse.json(payload, { status: 201 });
}
