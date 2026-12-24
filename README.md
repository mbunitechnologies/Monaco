# Monaco — Luxury Resort Virtual Walkthrough

A high-end interactive website for a private coastal resort: a full-screen 3D
virtual walkthrough of the entire estate with **guided teleport + smooth
camera paths** (no free first-person walking), **one single large GLB model**,
and **real apartment availability checking and booking in v1** — all wrapped
in the Solara-inspired, dark coastal-luxury design system.

**Stack:** Next.js 15 (App Router) · React Three Fiber / drei · Tailwind CSS v4 · Prisma + PostgreSQL · Zustand · CameraControls

---

## Quick start

```bash
git clone https://github.com/mbunitechnologies/Monaco.git
cd Monaco
npm install

# Local Postgres with zero config (embedded)
node scripts/local-db.mjs

# In another terminal
cp .env.example .env   # DATABASE_URL is already set for local-db
npx prisma migrate dev --name init
npx prisma db seed
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) → marketing page → **Enter Virtual Tour**.

### Optional: regenerate the placeholder GLB

```bash
npx tsx scripts/generate-resort-glb.mts
# writes public/models/resort.glb
```

Replace `public/models/resort.glb` with your final AI-generated resort model.
Named meshes / empties should match the keys in `lib/locations.ts`.

---

## Project layout

```
app/
  page.tsx                 # Marketing landing (Server Component + Prisma)
  tour/page.tsx            # Full-screen 3D tour route
  api/apartments/          # List, detail, availability
  api/bookings/            # Create booking (overlap-safe)
components/
  canvas/                  # R3F scene, CameraController, hotspots, model
  ui/                      # TourHUD, ApartmentPanel, AvailabilityCalendar, LoadingScreen
lib/
  locations.ts             # Camera poses + hotspot metadata
  tour-store.ts            # Zustand tour state
  dates.ts                 # Half-open day ranges
prisma/
  schema.prisma
  seed.ts
references/                # Design system, stack, booking flow, locations schema
.claude/skills/            # Progressive context skills for Claude Code
```

---

## Features (v1)

| Feature | Implementation |
|--------|----------------|
| Guided teleport | `CameraControls` + tweened paths from `lib/locations.ts` |
| Single GLB | `useGLTF('/models/resort.glb')` in `ResortModel` |
| Named hotspots | Mesh/empty names mapped to location ids |
| Availability | Half-open `[checkIn, checkOut)` ranges, no overlap |
| Booking | POST `/api/bookings` with guest info + conflict check |
| Design | Solara tokens in `app/globals.css` + Tailwind v4 `@theme` |

---

## Environment

```env
DATABASE_URL="postgresql://postgres:postgres@127.0.0.1:5433/monaco?schema=public"
```

For Vercel production, point `DATABASE_URL` at your hosted Postgres (Neon, Supabase, Vercel Postgres, etc.) and run migrations from CI or `prisma migrate deploy`.

---

## Deploy (Vercel)

1. Connect the GitHub repo to Vercel.
2. Set `DATABASE_URL` (and optional `DIRECT_URL` if required by your provider).
3. Build command: `prisma generate && next build`
4. After first deploy: `npx prisma migrate deploy` and seed if desired.

---

## Architecture notes

See `architecture.md`, `CLAUDE.md`, and the skills under `.claude/skills/` for progressive context loading when extending the project with Claude Code or similar agents.

Design tokens and Solara mapping live in `references/design-system.md` and `app/globals.css`.
