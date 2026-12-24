# Tech Stack Reference

## Core Packages
- next@15
- react@19 / react-dom
- three
- @react-three/fiber
- @react-three/drei
- @react-three/postprocessing
- @prisma/client + prisma
- @vercel/postgres (or Prisma with Vercel Postgres)

## Recommended Canvas Settings
- shadows
- camera={{ fov: 55–60, near: 0.1, far: 200 }}
- gl={{ antialias: true, toneMappingExposure: 1.1–1.3 }}

## Post-processing Defaults
- Bloom (luminanceThreshold ~0.8–0.9, intensity ~0.4–0.6)
- Vignette (subtle)
- Optional SSAO later if performance allows

## Hosting
- Frontend + API Routes → Vercel
- PostgreSQL → Vercel Postgres
- Heavy background jobs (if any) → Render
