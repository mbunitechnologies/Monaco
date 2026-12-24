"use client";

import { useCallback, useEffect, useState } from "react";
import AvailabilityCalendar from "./AvailabilityCalendar";
import { useTourStore } from "@/lib/tour-store";
import { diffDays, parseDay } from "@/lib/dates";
import type { ApartmentDTO, AvailabilityResponse, BookingResponse } from "@/lib/types";

/*
 * ApartmentPanel — slide-over with details, availability and booking
 * (booking-flow.md v1: teleport → panel opens automatically → pick dates
 * + guests → POST /api/bookings → success state).
 *
 * Light Solara surface panel over the dark scene; never blocks the canvas
 * when closed (pointer-events-none + fully translated away).
 */

type SubmitState = "idle" | "submitting" | "success";

export default function ApartmentPanel() {
  const slug = useTourStore((s) => s.openApartmentSlug);
  const closePanel = useTourStore((s) => s.closePanel);
  const isTransitioning = useTourStore((s) => s.isTransitioning);

  const [apartment, setApartment] = useState<ApartmentDTO | null>(null);
  const [apartmentLoading, setApartmentLoading] = useState(false);
  const [apartmentError, setApartmentError] = useState<string | null>(null);

  const [bookedRanges, setBookedRanges] = useState<AvailabilityResponse["bookedRanges"]>([]);
  const [availabilityLoading, setAvailabilityLoading] = useState(false);

  const [checkIn, setCheckIn] = useState<string | null>(null);
  const [checkOut, setCheckOut] = useState<string | null>(null);
  const [guests, setGuests] = useState(2);
  const [guestName, setGuestName] = useState("");
  const [guestEmail, setGuestEmail] = useState("");
  const [submitState, setSubmitState] = useState<SubmitState>("idle");
  const [error, setError] = useState<string | null>(null);
  const [booking, setBooking] = useState<BookingResponse | null>(null);

  const open = Boolean(slug) && !isTransitioning;

  /* ---- fetch apartment details + availability (booking-flow step 3) ---- */
  const loadAvailability = useCallback(async (apartmentSlug: string) => {
    setAvailabilityLoading(true);
    try {
      const res = await fetch(`/api/apartments/${apartmentSlug}/availability`, {
        cache: "no-store",
      });
      if (!res.ok) throw new Error("availability");
      const data: AvailabilityResponse = await res.json();
      setBookedRanges(data.bookedRanges);
    } catch {
      setBookedRanges([]);
    } finally {
      setAvailabilityLoading(false);
    }
  }, []);

  const load = useCallback(async (apartmentSlug: string) => {
    setApartmentLoading(true);
    setApartmentError(null);
    setBooking(null);
    setError(null);
    setSubmitState("idle");
    setCheckIn(null);
    setCheckOut(null);

    try {
      const res = await fetch(`/api/apartments/${apartmentSlug}`, { cache: "no-store" });
      if (!res.ok) throw new Error(res.status === 404 ? "Residence not found" : "Could not load residence");
      const data: ApartmentDTO = await res.json();
      setApartment(data);
      setGuests(Math.min(2, data.maxGuests));
    } catch (e) {
      setApartment(null);
      setApartmentError(e instanceof Error ? e.message : "Could not load residence");
    } finally {
      setApartmentLoading(false);
    }

    loadAvailability(apartmentSlug);
  }, [loadAvailability]);

  useEffect(() => {
    if (slug) load(slug);
    else {
      setApartment(null);
      setBooking(null);
    }
  }, [slug, load]);

  /* ---- Escape closes the panel ---- */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && open) closePanel();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, closePanel]);

  /* ---- booking submission (booking-flow steps 5–7) ---- */
  const nights =
    checkIn && checkOut ? diffDays(parseDay(checkIn), parseDay(checkOut)) : 0;
  const total = apartment ? nights * apartment.pricePerNight : 0;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!slug || !checkIn || !checkOut || !apartment) return;
    setSubmitState("submitting");
    setError(null);
    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slug,
          checkIn,
          checkOut,
          guests,
          guestName,
          guestEmail,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(typeof data.error === "string" ? data.error : "Something went wrong. Please try again.");
        setSubmitState("idle");
        return;
      }
      setBooking(data as BookingResponse);
      setSubmitState("success");
      // refresh booked ranges so the calendar reflects the new hold
      loadAvailability(slug);
    } catch {
      setError("Network error — please try again.");
      setSubmitState("idle");
    }
  };

  const inputClasses =
    "w-full rounded-lg border border-[#0b2e2b]/12 bg-white px-3 py-2.5 text-sm text-[#1a2e2b] outline-none transition focus:border-[#75846d] focus:ring-1 focus:ring-[#75846d]/30";

  return (
    <aside
      className={`fixed inset-y-0 right-0 z-50 flex w-full max-w-md flex-col bg-[#f7f7f7] text-[#1a2e2b] shadow-2xl transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
        open ? "translate-x-0" : "translate-x-full pointer-events-none"
      }`}
      aria-hidden={!open}
    >
      {/* header */}
      <div className="flex items-center justify-between border-b border-[#0b2e2b]/8 px-6 py-5">
        <div>
          <p className="text-[10px] uppercase tracking-[0.28em] text-[#75846d]">Residence</p>
          <h2 className="mt-1 font-display text-xl font-normal tracking-wide">
            {apartmentLoading ? "Loading…" : apartment?.name ?? "—"}
          </h2>
        </div>
        <button
          type="button"
          onClick={closePanel}
          className="rounded-full border border-[#0b2e2b]/15 px-3 py-1.5 text-[11px] uppercase tracking-[0.16em] text-[#1a2e2b]/70 transition hover:border-[#75846d]/50 hover:text-[#1a2e2b]"
        >
          Close
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-6 py-6">
        {apartmentError && (
          <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{apartmentError}</p>
        )}

        {apartment && submitState !== "success" && (
          <>
            <p className="text-[14px] font-light leading-relaxed text-[#1a2e2b]/75">
              {apartment.tagline}
            </p>
            <div className="mt-5 grid grid-cols-3 gap-3 text-center">
              {[
                { l: "Size", v: `${apartment.size} m²` },
                { l: "Beds", v: String(apartment.bedrooms) },
                { l: "Guests", v: String(apartment.maxGuests) },
              ].map((s) => (
                <div key={s.l} className="rounded-xl bg-white px-2 py-3 shadow-sm">
                  <p className="text-[10px] uppercase tracking-[0.18em] text-[#75846d]">{s.l}</p>
                  <p className="mt-1 text-sm font-medium">{s.v}</p>
                </div>
              ))}
            </div>

            {apartment.amenities?.length > 0 && (
              <div className="mt-6">
                <p className="text-[10px] uppercase tracking-[0.22em] text-[#75846d]">Amenities</p>
                <ul className="mt-3 flex flex-wrap gap-2">
                  {apartment.amenities.map((a) => (
                    <li
                      key={a}
                      className="rounded-full border border-[#0b2e2b]/10 bg-white px-3 py-1 text-[11px] text-[#1a2e2b]/80"
                    >
                      {a}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="mt-8">
              <p className="text-[10px] uppercase tracking-[0.22em] text-[#75846d]">
                Availability
              </p>
              <div className="mt-3">
                <AvailabilityCalendar
                  bookedRanges={bookedRanges}
                  loading={availabilityLoading}
                  checkIn={checkIn}
                  checkOut={checkOut}
                  onChange={(ci, co) => {
                    setCheckIn(ci);
                    setCheckOut(co);
                    setError(null);
                  }}
                />
              </div>
            </div>

            <form onSubmit={handleSubmit} className="mt-8 space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] uppercase tracking-[0.18em] text-[#75846d]">
                    Guests
                  </label>
                  <select
                    className={`${inputClasses} mt-1.5`}
                    value={guests}
                    onChange={(e) => setGuests(Number(e.target.value))}
                  >
                    {Array.from({ length: apartment.maxGuests }, (_, i) => i + 1).map((n) => (
                      <option key={n} value={n}>
                        {n}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-[10px] uppercase tracking-[0.18em] text-[#75846d]">
                    Nights
                  </label>
                  <p className="mt-1.5 rounded-lg border border-transparent px-3 py-2.5 text-sm">
                    {nights > 0 ? nights : "—"}
                  </p>
                </div>
              </div>

              <div>
                <label className="text-[10px] uppercase tracking-[0.18em] text-[#75846d]">
                  Full name
                </label>
                <input
                  required
                  className={`${inputClasses} mt-1.5`}
                  value={guestName}
                  onChange={(e) => setGuestName(e.target.value)}
                  placeholder="Your name"
                />
              </div>
              <div>
                <label className="text-[10px] uppercase tracking-[0.18em] text-[#75846d]">
                  Email
                </label>
                <input
                  required
                  type="email"
                  className={`${inputClasses} mt-1.5`}
                  value={guestEmail}
                  onChange={(e) => setGuestEmail(e.target.value)}
                  placeholder="you@example.com"
                />
              </div>

              {error && (
                <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>
              )}

              <div className="flex items-center justify-between pt-2">
                <div>
                  <p className="text-[10px] uppercase tracking-[0.18em] text-[#75846d]">Total</p>
                  <p className="mt-0.5 text-lg font-medium">
                    {nights > 0 ? `€${total.toLocaleString()}` : "—"}
                  </p>
                </div>
                <button
                  type="submit"
                  disabled={
                    submitState === "submitting" ||
                    !checkIn ||
                    !checkOut ||
                    nights < 1 ||
                    !guestName.trim() ||
                    !guestEmail.trim()
                  }
                  className="rounded-full bg-[#75846d] px-6 py-3 text-[11px] font-medium uppercase tracking-[0.18em] text-white transition enabled:hover:bg-[#65735e] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  {submitState === "submitting" ? "Sending…" : "Request stay"}
                </button>
              </div>
            </form>
          </>
        )}

        {submitState === "success" && booking && (
          <div className="flex flex-col items-start gap-4">
            <p className="text-[10px] uppercase tracking-[0.28em] text-[#75846d]">Confirmed request</p>
            <h3 className="font-display text-2xl font-normal">Thank you</h3>
            <p className="text-[14px] font-light leading-relaxed text-[#1a2e2b]/75">
              Your request for <strong>{booking.apartmentName ?? apartment?.name}</strong> from{" "}
              <strong>{booking.checkIn}</strong> to <strong>{booking.checkOut}</strong> has been
              received. Our concierge will confirm within 24 hours.
            </p>
            {booking.reference && (
              <p className="rounded-lg bg-white px-4 py-3 text-sm shadow-sm">
                Reference: <span className="font-medium tracking-wide">{booking.reference}</span>
              </p>
            )}
            <button
              type="button"
              onClick={closePanel}
              className="mt-4 rounded-full border border-[#0b2e2b]/15 px-5 py-2.5 text-[11px] uppercase tracking-[0.16em] text-[#1a2e2b]/70 transition hover:border-[#75846d]/50"
            >
              Back to the tour
            </button>
          </div>
        )}
      </div>
    </aside>
  );
}
