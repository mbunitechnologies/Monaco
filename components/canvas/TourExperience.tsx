"use client";

import { Suspense } from "react";
import { Canvas } from "@react-three/fiber";
import { ContactShadows, Environment, Lightformer } from "@react-three/drei";
import { EffectComposer, Bloom, Vignette } from "@react-three/postprocessing";
import ResortModel from "./ResortModel";
import CameraController from "./CameraController";
import TeleportHotspots from "./TeleportHotspots";

/*
 * Experience — full-screen canvas (architecture.md: Experience.tsx).
 *
 * Canvas settings follow references/stack.md:
 *   shadows, fov 55–60, near 0.1, far 200+, antialias,
 *   toneMappingExposure 1.1–1.3
 * Post-processing: Bloom (threshold ~0.85, intensity ~0.4–0.6) + Vignette.
 * Lighting: soft warm key (golden hour) + cool fill, sunset feel.
 * Environment is built from <Lightformer>s — no external HDRI fetch,
 * so the scene is fully self-contained and deterministic.
 */

function ResortLighting() {
  return (
    <>
      {/* warm golden-hour key light from the west */}
      <directionalLight
        position={[-70, 38, 14]}
        intensity={2.15}
        color="#ffd9a3"
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-bias={-0.0004}
        shadow-camera-left={-85}
        shadow-camera-right={85}
        shadow-camera-top={70}
        shadow-camera-bottom={-60}
        shadow-camera-near={10}
        shadow-camera-far={220}
      />
      {/* cool sky fill */}
      <hemisphereLight args={["#9fb8c8", "#14352f", 0.45]} />
      {/* faint ambient base */}
      <ambientLight intensity={0.18} color="#b8d0c9" />
      {/* subtle warm bounce from the south (sea side) */}
      <directionalLight position={[30, 8, 90]} intensity={0.5} color="#7fa8a0" />
    </>
  );
}

export default function TourExperience() {
  return (
    <div className="fixed inset-0 z-0" aria-label="Resort 3D walkthrough">
      <Canvas
        shadows
        dpr={[1, 1.75]}
        camera={{ fov: 55, near: 0.1, far: 500, position: [48, 30, 70] }}
        gl={{ antialias: true, toneMappingExposure: 1.12 }}
      >
        <color attach="background" args={["#0a2624"]} />
        <fog attach="fog" args={["#0a2624", 150, 430]} />

        <ResortLighting />

        <Suspense fallback={null}>
          <ResortModel />
          <ContactShadows
            position={[0, 0.035, -2]}
            scale={160}
            resolution={1024}
            far={9}
            blur={2.6}
            opacity={0.42}
            frames={1}
            color="#03100e"
          />
        </Suspense>

        <CameraController />
        <TeleportHotspots />

        <Environment resolution={256} frames={1}>
          <Lightformer
            form="rect"
            intensity={5}
            color="#ffd9a3"
            position={[-12, 2.2, -3]}
            rotation={[0, Math.PI / 2.4, 0]}
            scale={[7, 3.2, 1]}
          />
          <Lightformer
            form="rect"
            intensity={1.1}
            color="#9fc4c8"
            position={[0, 10, 0]}
            rotation={[Math.PI / 2, 0, 0]}
            scale={[18, 18, 1]}
          />
          <Lightformer
            form="rect"
            intensity={1.6}
            color="#8fb2b8"
            position={[10, 4.5, 6]}
            rotation={[0, -Math.PI / 2.6, 0]}
            scale={[6, 4, 1]}
          />
          <Lightformer
            form="rect"
            intensity={0.8}
            color="#d9b98a"
            position={[0, 1.2, 12]}
            rotation={[0, Math.PI, 0]}
            scale={[12, 2.4, 1]}
          />
        </Environment>

        <EffectComposer multisampling={4}>
          <Bloom
            mipmapBlur
            luminanceThreshold={0.85}
            luminanceSmoothing={0.28}
            intensity={0.5}
          />
          <Vignette offset={0.22} darkness={0.62} />
        </EffectComposer>
      </Canvas>
    </div>
  );
}
