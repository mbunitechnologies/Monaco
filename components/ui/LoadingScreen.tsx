"use client";

import { useEffect, useState } from "react";
import { useProgress } from "@react-three/drei";
import { useSearchParams } from "next/navigation";
import { useTourStore } from "@/lib/tour-store";
import { getLocationByApartment } from "@/lib/locations";

/*
 * LoadingScreen — full-screen veil while the GLB loads (ui-hud skill).
 * Shows elegant progress, then an "Enter the Resort" invitation.
 * Supports deep links: /tour?apartment=azure-penthouse
 */

export default function LoadingScreen() {
  const { progress, active } = useProgress();
  const started = useTourStore((s) => s.started);
  const start = useTourStore((s) => s.start);
  const searchParams = useSearchParams();
  const [showStallHint, setShowStallHint] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (!started) setShowStallHint(true);
    }, 9000);
    return () => clearTimeout(timer);
  }, [started]);

  const ready = progress >= 100 && !active;
  const hidden = started;

  const handleEnter = () => {
    const slug = searchParams.get("apartment");
    const location = slug ? getLocationByApartment(slug) : undefined;
    start(location?.id);
  };

  return (
    <div
      aria-hidden={hidden}
      className={[
        "fixed inset-0 z-50 flex flex-col items-center justify-center overflow-hidden",
        "bg-[#071f1d] transition-opacity duration-[900ms] ease-out",
        hidden ? "pointer-events-none opacity-0" : "opacity-100",
      ].join(" ")}
    >
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(60% 45% at 50% 38%, rgba(201,168,108,0.10) 0%, rgba(7,31,29,0) 70%)",
        }}
      />

      <div className="relative flex w-[min(420px,86vw)] flex-col items-center text-center">
        <p className="text-[11px] uppercase tracking-[0.5em] text-[#b8c0b6]/80">
          Monaco
        </p>
        <div className="hairline-gold my-6 h-px w-40" />
        <h1 className="text-balance font-display text-4xl font-normal leading-tight text-[#f7f7f7] md:text-5xl">
          A Private Coastal
          <br />
          Sanctuary
        </h1>
        <p className="mt-5 text-sm font-light leading-relaxed text-[#b8c0b6]">
          Preparing the guided virtual walkthrough
        </p>

        <div className="mt-10 h-px w-full overflow-hidden bg-white/10">
          <div
            className="h-full bg-[#c9a86c] transition-[width] duration-300 ease-out"
            style={{ width: `${Math.min(100, progress)}%` }}
          />
        </div>
        <div className="mt-3 flex w-full items-center justify-between text-[11px] uppercase tracking-[0.2em] text-[#b8c0b6]/80">
          <span>{ready ? "Ready" : "Loading"}</span>
          <span className="tabular-nums">{Math.round(progress)}%</span>
        </div>

        <button
          type="button"
          onClick={handleEnter}
          disabled={!ready}
          className={[
            "mt-12 rounded-full px-10 py-3.5 text-[13px] font-medium uppercase tracking-[0.18em]",
            "transition-all duration-300",
            ready
              ? "border border-[#c9a86c]/70 text-[#e2cf9f] hover:bg-[#c9a86c]/10 hover:tracking-[0.22em]"
              : "cursor-not-allowed border border-white/10 text-white/25",
          ].join(" ")}
        >
          Enter the Resort
        </button>

        {showStallHint && !ready && (
          <p className="animate-fade-in mt-6 text-xs text-[#b8c0b6]/70">
            Still preparing the scene — make sure{" "}
            <code className="text-[#e2cf9f]">public/models/resort.glb</code>{" "}
            exists.
          </p>
        )}
      </div>
    </div>
  );
}
