---
name: project-setup
description: Used when bootstrapping the Next.js + React Three Fiber project, installing dependencies, creating folder structure, setting up Prisma + Vercel Postgres, or initializing the resort walkthrough app
---

## Goal
Produce a clean, ready-to-run Next.js 15 project with React Three Fiber, Prisma, and the correct folder structure for the luxury resort virtual walkthrough.

## Phase 1: Initialize
- Create Next.js 15 app with App Router, TypeScript, Tailwind, ESLint
- Install core 3D packages: @react-three/fiber, @react-three/drei, @react-three/postprocessing, three
- Install Prisma + @prisma/client + Vercel Postgres helpers

## Phase 2: Folder Structure
Create exactly:
```
app/
  tour/page.tsx
  api/apartments/
  api/bookings/
components/
  canvas/
  ui/
lib/
  db.ts
  locations.ts
  types.ts
prisma/
public/models/
references/
.claude/skills/
```

## Phase 3: Base Config
- Configure next.config for Three.js / transpilePackages if needed
- Set up Prisma schema with Apartment, Booking, and basic Hotspot models
- Create lib/db.ts using Vercel Postgres + Prisma

## Phase 4: Verify
- Confirm `npm run dev` starts without errors
- Confirm Prisma client generates
- Confirm a minimal Canvas renders on /tour

## Rules
- Do not add free-roaming first-person controls in this skill
- Keep the single-GLB decision and guided teleport approach intact
- Prefer App Router and Server Components where possible
- Never install unnecessary UI libraries unless explicitly requested
