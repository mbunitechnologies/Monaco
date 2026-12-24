import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import type { ApartmentDTO } from "@/lib/types";

export const dynamic = "force-dynamic";

/** GET /api/apartments/[slug] — single residence details. */
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;

  const apartment = await db.apartment.findUnique({
    where: { slug },
  });

  if (!apartment) {
    return NextResponse.json({ error: "Residence not found" }, { status: 404 });
  }

  const payload: ApartmentDTO = {
    id: apartment.id,
    slug: apartment.slug,
    name: apartment.name,
    tagline: apartment.tagline,
    description: apartment.description,
    size: apartment.size,
    pricePerNight: apartment.pricePerNight,
    maxGuests: apartment.maxGuests,
    bedrooms: apartment.bedrooms,
    bathrooms: apartment.bathrooms,
    amenities: apartment.amenities,
    modelNode: apartment.modelNode,
  };

  return NextResponse.json(payload);
}
