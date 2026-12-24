"use client";

import { Suspense } from "react";
import dynamicImport from "next/dynamic";
import TourHUD from "@/components/ui/TourHUD";
import ApartmentPanel from "@/components/ui/ApartmentPanel";
import LoadingScreen from "@/components/ui/LoadingScreen";

/*
 * /tour — full-screen 3D virtual walkthrough.
 *
 * The canvas is client-only (WebGL); HUD, apartment panel and loading
 * veil are DOM overlays sharing state through lib/tour-store.ts.
 * Each overlay manages its own pointer-events so the 3D scene stays
 * interactive underneath (ui-hud skill rule).
 */

const TourExperience = dynamicImport(
  () => import("@/components/canvas/TourExperience"),
  { ssr: false, loading: () => null }
);

export default function TourPage() {
  return (
    <main className="relative h-dvh w-full overflow-hidden bg-[#071f1d]">
      <Suspense fallback={null}>
        <TourExperience />
        <LoadingScreen />
      </Suspense>
      <TourHUD />
      <ApartmentPanel />
    </main>
  );
}
