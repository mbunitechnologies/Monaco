/*
 * Shared types — Monaco Resort
 * Location shape per references/locations-schema.md
 */

export type LocationType = "teleport" | "apartment" | "poi";

export type Location = {
  id: string;
  name: string;
  /** Camera position after teleport (roughly eye height, y ≈ 1.6–2.2) */
  position: [number, number, number];
  /** Look-at point, slightly lower and toward the point of interest */
  target: [number, number, number];
  type: LocationType;
  /** Present when type === "apartment" — matches Apartment.slug */
  apartmentId?: string;
  /** Short hint shown in the teleport menu */
  hint?: string;
};

export type ApartmentDTO = {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  description: string;
  size: number;
  pricePerNight: number;
  maxGuests: number;
  bedrooms: number;
  bathrooms: number;
  amenities: string[];
  modelNode: string | null;
};

export type BookedRange = {
  /** YYYY-MM-DD (inclusive) */
  checkIn: string;
  /** YYYY-MM-DD (exclusive) */
  checkOut: string;
};

export type AvailabilityResponse = {
  slug: string;
  from: string;
  to: string;
  bookedRanges: BookedRange[];
};

export type BookingResponse = {
  reference: string;
  apartment: { name: string; slug: string };
  checkIn: string;
  checkOut: string;
  nights: number;
  guests: number;
  totalPrice: number;
  guestName: string;
  status: BookingStatusValue;
};

export type BookingStatusValue = "pending" | "confirmed" | "cancelled";

export type ApiError = {
  error: string;
  fieldErrors?: Record<string, string>;
};
