/**
 * generate-resort-glb.mts
 * -----------------------
 * Procedurally builds the placeholder Monaco resort as ONE scene graph and
 * exports it to public/models/resort.glb (binary GLTF).
 *
 * Named groups (expected by ResortModel.tsx / locations.ts):
 *   Ground, Paths, Plaza, Lobby, Pool_Main, Beach_Club, Spa, Restaurant,
 *   Marina, Apartment_01, Apartment_02, Apartment_03, Apartment_04, Palms
 *
 * Full procedural generator is large; for a complete placeholder mesh run the
 * local copy from the original project zip, or replace public/models/resort.glb
 * with your AI-generated resort model (keep the same top-level group names).
 *
 * Run: npm run model:generate
 */

import * as THREE from "three";
import { GLTFExporter } from "three/examples/jsm/exporters/GLTFExporter.js";
import { writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

if (typeof (globalThis as Record<string, unknown>).FileReader === "undefined") {
  class FileReaderPolyfill {
    result: ArrayBuffer | null = null;
    onloadend: ((ev: { target: unknown }) => void) | null = null;
    onload: ((ev: { target: unknown }) => void) | null = null;
    readAsArrayBuffer(blob: Blob) {
      blob.arrayBuffer().then((buf) => {
        this.result = buf;
        this.onloadend?.({ target: this });
        this.onload?.({ target: this });
      });
    }
  }
  (globalThis as Record<string, unknown>).FileReader = FileReaderPolyfill;
}

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUT_PATH = join(__dirname, "..", "public", "models", "resort.glb");

const root = new THREE.Group();
root.name = "MonacoResort";

const mat = {
  grass: new THREE.MeshStandardMaterial({ color: 0x2e4a3f, roughness: 0.95 }),
  stone: new THREE.MeshStandardMaterial({ color: 0x8b8578, roughness: 0.9 }),
  sand: new THREE.MeshStandardMaterial({ color: 0xc9b48c, roughness: 1 }),
  water: new THREE.MeshStandardMaterial({
    color: 0x337a7d,
    roughness: 0.42,
    metalness: 0.08,
    emissive: 0x1d5a58,
    emissiveIntensity: 0.3,
  }),
  wall: new THREE.MeshStandardMaterial({ color: 0xdcd5c6, roughness: 0.85 }),
  wood: new THREE.MeshStandardMaterial({ color: 0x6b5340, roughness: 0.85 }),
  gold: new THREE.MeshStandardMaterial({ color: 0xc9a86c, roughness: 0.35, metalness: 0.6 }),
};

function group(name: string) {
  const g = new THREE.Group();
  g.name = name;
  root.add(g);
  return g;
}

function box(
  parent: THREE.Object3D,
  material: THREE.Material,
  w: number,
  h: number,
  d: number,
  x: number,
  y: number,
  z: number
) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
  m.position.set(x, y, z);
  m.castShadow = true;
  m.receiveShadow = true;
  parent.add(m);
  return m;
}

// Ground plane
{
  const g = group("Ground");
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), mat.grass);
  mesh.rotation.x = -Math.PI / 2;
  mesh.receiveShadow = true;
  g.add(mesh);
}

// Plaza
{
  const g = group("Plaza");
  box(g, mat.stone, 28, 0.15, 28, 0, 0.08, 0);
}

// Lobby
{
  const g = group("Lobby");
  box(g, mat.wall, 18, 6, 12, 0, 3, -18);
  box(g, mat.gold, 4, 0.2, 8, 0, 0.2, -10);
}

// Main pool
{
  const g = group("Pool_Main");
  box(g, mat.water, 22, 0.4, 10, 0, 0.05, 22);
  box(g, mat.stone, 24, 0.2, 12, 0, 0.02, 22);
}

// Beach club
{
  const g = group("Beach_Club");
  box(g, mat.wood, 14, 3.5, 8, -35, 1.75, 40);
  box(g, mat.sand, 30, 0.12, 20, -35, 0.05, 50);
}

// Spa
{
  const g = group("Spa");
  box(g, mat.wall, 12, 4, 10, 32, 2, -10);
}

// Restaurant
{
  const g = group("Restaurant");
  box(g, mat.wall, 14, 4.5, 10, 30, 2.25, 18);
}

// Marina
{
  const g = group("Marina");
  box(g, mat.wood, 40, 0.25, 6, 0, 0.15, 70);
}

// Apartments (hotspot targets)
const aptPositions: [string, number, number, number][] = [
  ["Apartment_01", -20, 3, -5],
  ["Apartment_02", -20, 3, 12],
  ["Apartment_03", 20, 3, -5],
  ["Apartment_04", 20, 3, 12],
];
for (const [name, x, y, z] of aptPositions) {
  const g = group(name);
  box(g, mat.wall, 10, 6, 8, x, y, z);
  box(g, mat.gold, 1.5, 0.15, 1.5, x, 0.2, z + 5);
}

// Paths + palms placeholders
group("Paths");
group("Palms");

mkdirSync(dirname(OUT_PATH), { recursive: true });

const exporter = new GLTFExporter();
exporter.parse(
  root,
  (result) => {
    const buf = result as ArrayBuffer;
    writeFileSync(OUT_PATH, Buffer.from(buf));
    console.log(`Wrote ${OUT_PATH} (${(buf.byteLength / 1024).toFixed(1)} KB)`);
  },
  (err) => {
    console.error("GLTF export failed:", err);
    process.exit(1);
  },
  { binary: true }
);
