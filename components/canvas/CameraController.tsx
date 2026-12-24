"use client";

import { useEffect, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { CameraControls } from "@react-three/drei";
import CameraControlsImpl from "camera-controls";
import * as THREE from "three";
import { useTourStore } from "@/lib/tour-store";
import { getLocation } from "@/lib/locations";
import type { Location } from "@/lib/types";

/*
 * CameraController — guided teleport with smooth camera paths.
 *
 * - Uses drei <CameraControls> (camera-controls) as the only controller.
 * - Transitions are hand-tweened over ~2.3s with an easeInOutCubic curve
 *   (references/design-system.md: camera transitions 2.0–2.5s, calm ease).
 * - After arrival the visitor may look around gently: rotation and dolly
 *   are clamped relative to the arrival view; panning is disabled.
 */

const TRANSITION_SECONDS = 2.3;
const INTRO_SECONDS = 3.2;

const easeInOutCubic = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

type TweenState = {
  locationId: string;
  fromPos: THREE.Vector3;
  toPos: THREE.Vector3;
  fromTarget: THREE.Vector3;
  toTarget: THREE.Vector3;
  elapsed: number;
  duration: number;
  /** Vertical bulge (metres) applied mid-flight — keeps aerial arrivals from clipping buildings */
  arcHeight: number;
};

const clamp = THREE.MathUtils.clamp;

function applyLookAroundLimits(controls: CameraControlsImpl, location: Location) {
  const az = controls.azimuthAngle;
  const polar = controls.polarAngle;

  if (location.type === "poi") {
    // Aerial overview: generous look-around, wide dolly range.
    controls.minAzimuthAngle = az - 2.2;
    controls.maxAzimuthAngle = az + 2.2;
    controls.minPolarAngle = clamp(polar - 0.55, 0.15, Math.PI);
    controls.maxPolarAngle = clamp(polar + 0.55, 0, Math.PI - 0.05);
    controls.minDistance = 30;
    controls.maxDistance = 110;
  } else if (location.type === "apartment") {
    // Residences: stand back far enough to take in the facade.
    controls.minAzimuthAngle = az - 0.7;
    controls.maxAzimuthAngle = az + 0.7;
    controls.minPolarAngle = clamp(polar - 0.35, 0.9, Math.PI);
    controls.maxPolarAngle = clamp(polar + 0.3, 0, 1.72);
    controls.minDistance = 2;
    controls.maxDistance = 26;
  } else {
    // Ground locations: a calm, limited "stand and gaze" window.
    controls.minAzimuthAngle = az - 0.55;
    controls.maxAzimuthAngle = az + 0.55;
    controls.minPolarAngle = clamp(polar - 0.3, 0.9, Math.PI);
    controls.maxPolarAngle = clamp(polar + 0.3, 0, 1.72);
    controls.minDistance = 1.6;
    controls.maxDistance = 15;
  }
}

export default function CameraController() {
  const controlsRef = useRef<CameraControlsImpl>(null);
  const tweenRef = useRef<TweenState | null>(null);
  const camera = useThree((s) => s.camera);
  const gl = useThree((s) => s.gl);

  // Await a pending teleport target, then start the glide.
  useEffect(() => {
    const unsub = useTourStore.subscribe((state, prev) => {
      if (state.pendingLocationId === prev.pendingLocationId) return;
      if (!state.pendingLocationId || !controlsRef.current) return;
      const location = getLocation(state.pendingLocationId);
      if (!location) return;

      const controls = controlsRef.current;
      const fromPos = camera.position.clone();
      const fromTarget = new THREE.Vector3();
      controls.getTarget(fromTarget);

      tweenRef.current = {
        locationId: location.id,
        fromPos,
        toPos: new THREE.Vector3(...location.position),
        fromTarget,
        toTarget: new THREE.Vector3(...location.target),
        elapsed: 0,
        // Intro flight (aerial -> arrival plaza) is a touch longer and arcs.
        duration:
          state.currentLocationId === null ? INTRO_SECONDS : TRANSITION_SECONDS,
        arcHeight:
          state.currentLocationId === null
            ? 16
            : location.type === "poi"
              ? 12
              : 0.9,
      };
      controls.enabled = false;
      gl.domElement.style.cursor = "";
    });
    return unsub;
  }, [camera, gl]);

  // Configure the controller once.
  useEffect(() => {
    const controls = controlsRef.current;
    if (!controls) return;

    controls.enabled = false; // until the visitor enters via the loading screen
    controls.draggingSmoothTime = 0.14;

    const { ACTION } = CameraControlsImpl;
    // No truck/pan: guided experience only.
    controls.mouseButtons.right = ACTION.NONE;
    controls.mouseButtons.middle = ACTION.NONE;
    // pinch stays a gentle dolly; two-finger truck disabled
    controls.touches.two = ACTION.TOUCH_DOLLY;
  }, []);

  useFrame((_, delta) => {
    const tween = tweenRef.current;
    const controls = controlsRef.current;
    if (!tween || !controls) return;

    tween.elapsed += delta;
    const t = clamp(tween.elapsed / tween.duration, 0, 1);
    const e = easeInOutCubic(t);

    const pos = new THREE.Vector3().lerpVectors(
      tween.fromPos,
      tween.toPos,
      e
    );
    // Gentle parabolic arc — rises mid-flight, settles on arrival.
    if (tween.arcHeight > 0) {
      pos.y += Math.sin(t * Math.PI) * tween.arcHeight;
    }
    const target = new THREE.Vector3().lerpVectors(
      tween.fromTarget,
      tween.toTarget,
      e
    );

    controls.setLookAt(
      pos.x,
      pos.y,
      pos.z,
      target.x,
      target.y,
      target.z,
      false
    );

    if (t >= 1) {
      const location = getLocation(tween.locationId);
      tweenRef.current = null;
      if (location) {
        applyLookAroundLimits(controls, location);
        controls.enabled = true;
        useTourStore.getState().completeArrival();
      }
    }
  });

  return (
    <CameraControls
      ref={controlsRef}
      makeDefault
      smoothTime={0.25}
      draggingSmoothTime={0.14}
    />
  );
}
