import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import type { ApartmentDTO } from "@/lib/types";

export const dynamic = "force-dynamic";

/** GET /api/apartments — list all residences (ordered by nightly rate). */
export async function GET() {
  const apartments = await db.apartment.findMany({
    orderBy: { pricePerNight: "desc" },
  });

  const payload: ApartmentDTO[] = apartments.map((a) => ({
    id: a.id,
    slug: a.slug,
    name: a.name,
    tagline: a.tagline,
    description: a.description,
    size: a.size,
    pricePerNight: a.pricePerNight,
    maxGuests: a.maxGuests,
    bedrooms: a.bedrooms,
    bathrooms: a.bathrooms,
    amenities: a.amenities,
    modelNode: a.modelNode,
  }));

  return NextResponse.json(payload);
}
