"use client";

import { create } from "zustand";
import {
  DEFAULT_LOCATION_ID,
  getLocation,
  getLocationByApartment,
} from "./locations";
import type { Location } from "./types";

/*
 * Tour state — the single source of truth shared between the 3D canvas
 * (CameraController, TeleportHotspots) and the DOM overlays (TourHUD,
 * ApartmentPanel). Zustand bridges the R3F reconciler boundary cleanly.
 */

type TourState = {
  /** True once the visitor pressed "Enter the Resort" on the loading screen */
  started: boolean;
  /** Settled location (camera has arrived) */
  currentLocationId: string | null;
  /** Destination of an in-flight camera transition */
  pendingLocationId: string | null;
  isTransitioning: boolean;
  /** Apartment slug whose side panel is open (set on arrival) */
  openApartmentSlug: string | null;

  /** Begin the tour, flying straight to `locationId` (default: arrival plaza) */
  start: (locationId?: string) => void;
  travelTo: (locationId: string) => void;
  completeArrival: () => void;
  openPanelFor: (slug: string) => void;
  closePanel: () => void;
};

export const useTourStore = create<TourState>((set, get) => ({
  started: false,
  currentLocationId: null,
  pendingLocationId: null,
  isTransitioning: false,
  openApartmentSlug: null,

  start: (locationId?: string) => {
    if (get().started) return;
    set({ started: true });
    // Elegant intro: glide from the aerial overview into the first viewpoint.
    get().travelTo(locationId ?? DEFAULT_LOCATION_ID);
  },

  travelTo: (locationId) => {
    const { isTransitioning, currentLocationId } = get();
    if (isTransitioning) return;
    if (locationId === currentLocationId) return;
    set({ pendingLocationId: locationId, isTransitioning: true });
  },

  completeArrival: () => {
    const { pendingLocationId } = get();
    const loc = getLocation(pendingLocationId);
    set({
      currentLocationId: pendingLocationId,
      pendingLocationId: null,
      isTransitioning: false,
      openApartmentSlug:
        loc?.type === "apartment" ? loc.apartmentId ?? null : null,
    });
  },

  openPanelFor: (slug) => {
    set({ openApartmentSlug: slug });
  },

  closePanel: () => set({ openApartmentSlug: null }),
}));

/** Convenience selector: the settled Location object (or undefined). */
export function useCurrentLocation(): Location | undefined {
  return useTourStore((s) => getLocation(s.currentLocationId));
}

export function getApartmentLocation(slug: string): Location | undefined {
  return getLocationByApartment(slug);
}

// Expose for debugging / e2e tests (harmless in production).
if (typeof window !== "undefined") {
  (window as unknown as { __monacoTour: typeof useTourStore }).__monacoTour =
    useTourStore;
}
