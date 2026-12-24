"use client";

import { getLocation } from "@/lib/locations";
import { useTourStore } from "@/lib/tour-store";

/*
 * TourHUD — current location name + teleport menu (ui-hud skill).
 * Wrapper is pointer-events-none; only the pills are interactive so the
 * 3D scene underneath stays fully clickable.
 */

const ORDER = [
  "overview",
  "arrival-plaza",
  "lobby",
  "gardens",
  "pool-main",
  "beach-club",
  "spa",
  "restaurant",
  "marina",
  "apartment-azure",
  "apartment-marina",
  "apartment-coral",
  "apartment-lighthouse",
];

export default function TourHUD() {
  const started = useTourStore((s) => s.started);
  const currentLocationId = useTourStore((s) => s.currentLocationId);
  const pendingLocationId = useTourStore((s) => s.pendingLocationId);
  const isTransitioning = useTourStore((s) => s.isTransitioning);
  const travelTo = useTourStore((s) => s.travelTo);
  const openApartmentSlug = useTourStore((s) => s.openApartmentSlug);

  if (!started) return null;

  const shown = getLocation(isTransitioning ? pendingLocationId : currentLocationId);
  const current = getLocation(currentLocationId);

  return (
    <div className="pointer-events-none fixed inset-0 z-30">
      <div className="absolute left-5 top-5 md:left-8 md:top-7">
        <div className="animate-fade-up flex items-baseline gap-3">
          <span className="text-[11px] font-medium uppercase tracking-[0.42em] text-[#c9a86c]">
            Monaco
          </span>
          <span className="hidden h-px w-8 bg-[#c9a86c]/50 md:block" />
          <span className="hidden text-[10px] uppercase tracking-[0.3em] text-[#b8c0b6]/80 md:block">
            Guided Walkthrough
          </span>
        </div>
        {shown && (
          <div key={shown.id} className="animate-fade-up mt-3">
            <h2 className="font-display text-2xl font-normal tracking-wide text-[#f7f7f7] md:text-[2rem] md:leading-tight">
              {shown.name}
            </h2>
            {shown.hint && !isTransitioning && (
              <p className="mt-1 text-xs font-light italic text-[#b8c0b6]/90">
                {shown.hint}
              </p>
            )}
            {isTransitioning && (
              <p className="animate-pulse-soft mt-1 text-xs font-light uppercase tracking-[0.24em] text-[#c9a86c]/90">
                Travelling…
              </p>
            )}
          </div>
        )}
      </div>

      <div className="absolute inset-x-0 bottom-5 flex justify-center px-3 md:bottom-7">
        <nav
          aria-label="Teleport menu"
          className="no-scrollbar pointer-events-auto flex max-w-full items-center gap-1.5 overflow-x-auto rounded-full border border-white/10 bg-[#071f1d]/55 px-2.5 py-2 backdrop-blur-xl md:gap-2 md:px-3"
        >
          {ORDER.map((id) => {
            const loc = getLocation(id);
            if (!loc) return null;
            const isApartment = loc.type === "apartment";
            const active = id === currentLocationId;
            const isOpenPanel =
              isApartment && openApartmentSlug === loc.apartmentId;
            return (
              <button
                key={id}
                type="button"
                onClick={() => {
                  if (active) {
                    if (isApartment && loc.apartmentId)
                      useTourStore.getState().openPanelFor(loc.apartmentId);
                    return;
                  }
                  travelTo(id);
                }}
                className={[
                  "flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 py-1.5",
                  "text-[10px] font-medium uppercase tracking-[0.16em]",
                  "transition-all duration-200",
                  active || isOpenPanel
                    ? "border border-[#c9a86c]/60 bg-[#c9a86c]/12 text-[#e2cf9f]"
                    : "border border-white/8 bg-white/4 text-[#f7f7f7]/85 hover:border-[#c9a86c]/45 hover:text-[#e2cf9f]",
                  isTransitioning ? "pointer-events-none" : "",
                ].join(" ")}
              >
                {isApartment && (
                  <span className="h-1 w-1 rounded-full bg-[#c9a86c]" />
                )}
                {loc.name}
              </button>
            );
          })}
        </nav>
      </div>

      {current?.type === "apartment" && (
        <p className="absolute bottom-6 right-6 hidden max-w-[220px] text-right text-[11px] font-light leading-relaxed text-[#b8c0b6]/70 lg:block">
          Click the residence again to reopen its details
        </p>
      )}
    </div>
  );
}
