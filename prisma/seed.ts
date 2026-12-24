import { PrismaClient } from "@prisma/client";
import { LOCATIONS } from "../lib/locations";

/*
 * Seed: four residences (matching GLB groups Apartment_01–04) + the
 * Hotspot mirror of lib/locations.ts (project-setup skill Phase 3).
 * Also seeds one past + one future demo booking so the availability
 * calendar shows real blocked ranges on first run.
 */

const prisma = new PrismaClient();

const APARTMENTS = [
  {
    slug: "azure-penthouse",
    name: "Azure Penthouse",
    tagline: "The entire horizon, privately yours",
    description:
      "Occupying the top three levels of the estate's eastern residence, the Azure Penthouse wraps its owners in glass and warm limestone. A private rooftop pool hangs above the sea, the chef's kitchen opens onto a panoramic lounge, and every sunset arrives through eleven metres of uninterrupted glazing.",
    size: 145,
    pricePerNight: 1450,
    maxGuests: 6,
    bedrooms: 3,
    bathrooms: 3,
    modelNode: "Apartment_01",
    amenities: [
      "Private rooftop pool",
      "Panoramic sea view",
      "Chef's kitchen",
      "Home cinema",
      "Dedicated concierge",
      "Terrace dining",
    ],
  },
  {
    slug: "marina-duplex",
    name: "Marina Duplex",
    tagline: "Wake to the sound of rigging in the wind",
    description:
      "A two-level retreat poised directly above the marina promenade. The lower floor opens onto its own sea terrace; the upper floor holds a quiet lounge beneath a timber ceiling. Steps lead straight down to the piers, where the house tender is kept moored for guests.",
    size: 120,
    pricePerNight: 980,
    maxGuests: 4,
    bedrooms: 2,
    bathrooms: 2,
    modelNode: "Apartment_02",
    amenities: [
      "Private sea terrace",
      "Marina access",
      "House tender on request",
      "Fireplace lounge",
      "Morning coffee service",
    ],
  },
  {
    slug: "coral-garden-suite",
    name: "Coral Garden Suite",
    tagline: "A bungalow hidden among the palms",
    description:
      "The most intimate of the residences: a single-level garden suite set back from the shoreline path. Full-height glazing slides away toward a private plunge pool surrounded by frangipani, and the outdoor rain shower works equally well at midnight.",
    size: 85,
    pricePerNight: 640,
    maxGuests: 2,
    bedrooms: 1,
    bathrooms: 1,
    modelNode: "Apartment_03",
    amenities: [
      "Private plunge pool",
      "Outdoor rain shower",
      "Private garden",
      "Breakfast in the garden",
      "Bespoke minibar",
    ],
  },
  {
    slug: "lighthouse-loft",
    name: "Lighthouse Loft",
    tagline: "One room, one tower, one view",
    description:
      "Inside the estate's restored lighthouse, a circular loft rises through five metres of white plaster to the original lantern room — now a reading den under a brass dome. The wraparound gallery catches both sunrise over the bay and the last gold light on the water.",
    size: 72,
    pricePerNight: 520,
    maxGuests: 2,
    bedrooms: 1,
    bathrooms: 1,
    modelNode: "Apartment_04",
    amenities: [
      "Lantern reading room",
      "360° gallery",
      "Spiral library ladder",
      "Sunrise view",
      "Nespresso & cellar",
    ],
  },
];

function utcDay(offsetDays: number): Date {
  const now = new Date();
  const d = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate())
  );
  d.setUTCDate(d.getUTCDate() + offsetDays);
  return d;
}

async function main() {
  console.log("Seeding apartments…");
  for (const data of APARTMENTS) {
    await prisma.apartment.upsert({
      where: { slug: data.slug },
      update: data,
      create: data,
    });
  }
  console.log(`  ${APARTMENTS.length} apartments ready.`);

  console.log("Seeding hotspots (mirror of lib/locations.ts)…");
  const slugToId = new Map<string, string>();
  for (const a of APARTMENTS) {
    const dbApartment = await prisma.apartment.findUnique({ where: { slug: a.slug } });
    if (dbApartment) slugToId.set(a.slug, dbApartment.id);
  }

  for (const loc of LOCATIONS) {
    const base = {
      locationId: loc.id,
      name: loc.name,
      type: loc.type,
      positionX: loc.position[0],
      positionY: loc.position[1],
      positionZ: loc.position[2],
      targetX: loc.target[0],
      targetY: loc.target[1],
      targetZ: loc.target[2],
    };
    const apartmentId =
      loc.type === "apartment" && loc.apartmentId
        ? slugToId.get(loc.apartmentId)
        : null;
    await prisma.hotspot.upsert({
      where: { locationId: loc.id },
      update: { ...base, apartmentId },
      create: { ...base, apartmentId },
    });
  }
  console.log(`  ${LOCATIONS.length} hotspots ready.`);

  console.log("Seeding demo bookings…");
  const azure = await prisma.apartment.findUnique({ where: { slug: "azure-penthouse" } });
  const coral = await prisma.apartment.findUnique({ where: { slug: "coral-garden-suite" } });

  if (azure) {
    const existing = await prisma.booking.findFirst({
      where: {
        apartmentId: azure.id,
        checkIn: utcDay(18),
        guestEmail: "demo@monaco.example",
      },
    });
    if (!existing) {
      await prisma.booking.create({
        data: {
          reference: "MNC-DEMO01",
          apartmentId: azure.id,
          checkIn: utcDay(18),
          checkOut: utcDay(23),
          guests: 4,
          totalPrice: 5 * azure.pricePerNight,
          status: "confirmed",
          guestName: "Amelia Laurent",
          guestEmail: "demo@monaco.example",
        },
      });
    }
  }
  if (coral) {
    const existing = await prisma.booking.findFirst({
      where: {
        apartmentId: coral.id,
        checkIn: utcDay(9),
        guestEmail: "demo@monaco.example",
      },
    });
    if (!existing) {
      await prisma.booking.create({
        data: {
          reference: "MNC-DEMO02",
          apartmentId: coral.id,
          checkIn: utcDay(9),
          checkOut: utcDay(12),
          guests: 2,
          totalPrice: 3 * coral.pricePerNight,
          status: "confirmed",
          guestName: "Amelia Laurent",
          guestEmail: "demo@monaco.example",
        },
      });
    }
  }
  console.log("  Demo bookings ready.");
  console.log("Seed complete.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
