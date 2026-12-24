"use client";

import { useMemo, useRef, useState } from "react";
import { useFrame, ThreeEvent } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import * as THREE from "three";
import { LOCATIONS } from "@/lib/locations";
import { useTourStore } from "@/lib/tour-store";
import type { Location } from "@/lib/types";

/*
 * TeleportHotspots — elegant gold markers (references/design-system.md):
 *   - thin gold ring with soft emissive glow (caught by Bloom)
 *   - slow, calm pulse
 *   - small dark pill label with backdrop blur (DOM via drei <Html>)
 * Click → guided camera transition (+ panel on arrival for apartments).
 */

const GOLD = "#c9a86c";

function Hotspot({
  location,
  phase,
  isCurrent,
  isTransitioning,
}: {
  location: Location;
  phase: number;
  isCurrent: boolean;
  isTransitioning: boolean;
}) {
  const travelTo = useTourStore((s) => s.travelTo);
  const openPanelFor = useTourStore((s) => s.openPanelFor);
  const ringRef = useRef<THREE.Mesh>(null);
  const haloRef = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);

  const isApartment = location.type === "apartment";
  const x = location.position[0];
  const z = location.position[2];

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const pulse = 1 + Math.sin(t * 1.6 + phase) * 0.07;
    const hoverBoost = hovered ? 1.12 : 1;
    if (ringRef.current) {
      ringRef.current.scale.setScalar(pulse * hoverBoost);
    }
    if (haloRef.current) {
      haloRef.current.scale.setScalar(pulse * 1.35 * hoverBoost);
      const mat = haloRef.current.material as THREE.MeshBasicMaterial;
      mat.opacity = 0.16 + Math.sin(t * 1.6 + phase) * 0.08 + (hovered ? 0.1 : 0);
    }
  });

  const handleClick = (event: ThreeEvent<MouseEvent>) => {
    event.stopPropagation();
    if (isTransitioning) return;
    if (isCurrent) {
      if (isApartment && location.apartmentId) openPanelFor(location.apartmentId);
      return;
    }
    travelTo(location.id);
  };

  const handleOver = (event: ThreeEvent<PointerEvent>) => {
    event.stopPropagation();
    setHovered(true);
    document.body.style.cursor = "pointer";
  };

  const handleOut = () => {
    setHovered(false);
    document.body.style.cursor = "";
  };

  if (isCurrent) return null;

  return (
    <group position={[x, 0.06, z]}>
      <mesh
        position={[0, 0.25, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        onClick={handleClick}
        onPointerOver={handleOver}
        onPointerOut={handleOut}
      >
        <circleGeometry args={[1.7, 24]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>

      <mesh ref={ringRef} rotation={[-Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.52, 0.028, 12, 48]} />
        <meshStandardMaterial
          color={GOLD}
          emissive={GOLD}
          emissiveIntensity={hovered ? 2.6 : 1.9}
          toneMapped={false}
          roughness={0.35}
          metalness={0.55}
        />
      </mesh>

      <mesh ref={haloRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, 0]}>
        <ringGeometry args={[0.62, 1.05, 40]} />
        <meshBasicMaterial
          color={GOLD}
          transparent
          opacity={0.18}
          depthWrite={false}
          side={THREE.DoubleSide}
        />
      </mesh>

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
        <circleGeometry args={[0.09, 16]} />
        <meshStandardMaterial
          color={GOLD}
          emissive={GOLD}
          emissiveIntensity={2.2}
          toneMapped={false}
        />
      </mesh>

      <Html
        position={[0, 1.05, 0]}
        center
        distanceFactor={16}
        zIndexRange={[15, 0]}
        occlude
        style={{ pointerEvents: "none" }}
      >
        <div
          className={[
            "flex items-center gap-1.5 whitespace-nowrap rounded-full border px-3 py-1",
            "bg-[#071f1d]/70 backdrop-blur-md transition-colors duration-200",
            isApartment ? "border-[#c9a86c]/40" : "border-white/10",
          ].join(" ")}
        >
          {isApartment && <span className="h-1 w-1 rounded-full bg-[#c9a86c]" />}
          <span
            className={[
              "text-[11px] font-medium uppercase tracking-[0.16em]",
              isApartment ? "text-[#e2cf9f]" : "text-white/90",
            ].join(" ")}
          >
            {location.name}
          </span>
        </div>
      </Html>
    </group>
  );
}

export default function TeleportHotspots() {
  const started = useTourStore((s) => s.started);
  const currentLocationId = useTourStore((s) => s.currentLocationId);
  const isTransitioning = useTourStore((s) => s.isTransitioning);

  const phases = useMemo(
    () => LOCATIONS.map((_, i) => (i * 1.7) % (Math.PI * 2)),
    []
  );

  if (!started) return null;

  return (
    <group>
      {LOCATIONS.map((location, i) => (
        <Hotspot
          key={location.id}
          location={location}
          phase={phases[i]}
          isCurrent={location.id === currentLocationId}
          isTransitioning={isTransitioning}
        />
      ))}
    </group>
  );
}
