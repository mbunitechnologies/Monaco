"use client";

import { useEffect, useMemo } from "react";
import { ThreeEvent } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import * as THREE from "three";
import { useTourStore } from "@/lib/tour-store";
import { getLocationByApartment } from "@/lib/locations";

/*
 * ResortModel — loads the ONE large GLB (model-integration skill).
 *
 * Expected top-level groups inside the GLB:
 *   Apartment_01 … Apartment_04  → clickable, teleport to their apartment
 *   (Pool_Main, Lobby, Spa, Restaurant, Marina, Beach_Club … decoration)
 *
 * Swap public/models/resort.glb for your real architecture model keeping
 * the same names and everything keeps working.
 */

const MODEL_URL = "/models/resort.glb";

/** GLB group name → apartment slug (matches seed data + locations.ts). */
const APARTMENT_NODE_SLUGS: Record<string, string> = {
  Apartment_01: "azure-penthouse",
  Apartment_02: "marina-duplex",
  Apartment_03: "coral-garden-suite",
  Apartment_04: "lighthouse-loft",
};

function findApartmentSlug(object: THREE.Object3D): string | null {
  let o: THREE.Object3D | null = object;
  while (o) {
    const slug = APARTMENT_NODE_SLUGS[o.name];
    if (slug) return slug;
    o = o.parent;
  }
  return null;
}

export default function ResortModel() {
  const { scene } = useGLTF(MODEL_URL);
  const travelTo = useTourStore((s) => s.travelTo);
  const isTransitioning = useTourStore((s) => s.isTransitioning);

  // Shadows on every mesh (ContactShadows + directional shadow map).
  useEffect(() => {
    scene.traverse((obj) => {
      const mesh = obj as THREE.Mesh;
      if (mesh.isMesh) {
        mesh.castShadow = true;
        mesh.receiveShadow = true;
      }
    });
  }, [scene]);

  const hasClickableApartments = useMemo(
    () =>
      Object.keys(APARTMENT_NODE_SLUGS).some((name) =>
        Boolean(scene.getObjectByName(name))
      ),
    [scene]
  );

  const handlePointerDown = (event: ThreeEvent<PointerEvent>) => {
    if (isTransitioning) return;
    const slug = findApartmentSlug(event.object);
    if (!slug) return;
    event.stopPropagation();
    const location = getLocationByApartment(slug);
    if (!location) return;
    // Teleport to the apartment viewpoint; the panel opens on arrival.
    travelTo(location.id);
  };

  const handlePointerOver = (event: ThreeEvent<PointerEvent>) => {
    if (isTransitioning) return;
    const slug = findApartmentSlug(event.object);
    if (!slug) return;
    event.stopPropagation();
    document.body.style.cursor = "pointer";
  };

  const handlePointerOut = () => {
    document.body.style.cursor = "";
  };

  return (
    <primitive
      object={scene}
      onPointerDown={hasClickableApartments ? handlePointerDown : undefined}
      onPointerOver={hasClickableApartments ? handlePointerOver : undefined}
      onPointerOut={hasClickableApartments ? handlePointerOut : undefined}
    />
  );
}

useGLTF.preload(MODEL_URL);
