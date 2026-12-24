# Architecture – Luxury Resort Virtual Walkthrough

## High-Level Stack

| Layer              | Technology                          | Hosting          |
|--------------------|-------------------------------------|------------------|
| Frontend + 3D      | Next.js 15 (App Router) + React Three Fiber + Drei + Postprocessing | Vercel |
| 3D Model           | Single optimized GLB                | Vercel Blob / public/models |
| Database           | PostgreSQL + Prisma                 | Vercel Postgres  |
| Backend / API      | Next.js API Routes (primary)        | Vercel           |
| Optional heavy API | Node/Express or Fastify             | Render           |
| Auth (optional)    | NextAuth.js or Clerk                | —                |

## Core User Experience

1. User lands on marketing page → clicks “Enter Virtual Tour”
2. Full-screen 3D experience loads the single resort GLB
3. Guided teleport system with elegant hotspots
4. Smooth camera path transitions using CameraControls
5. Clicking an apartment hotspot opens a side panel with details + availability + booking form
6. Booking creates a record in Postgres and can trigger confirmation email

## 3D Scene Responsibilities

- `Experience.tsx` – Canvas, lights, environment, post-processing
- `ResortModel.tsx` – Loads the single GLB, optional named mesh interaction
- `CameraController.tsx` – Smooth setLookAt transitions between locations
- `TeleportHotspots.tsx` – Visual markers + click handlers
- `TourHUD.tsx` – Current location name + teleport menu
- `ApartmentPanel.tsx` – Details, calendar, availability, book button

## Data Model (Core Entities)

- Apartment (slug, name, description, size, price, amenities, modelNode)
- Hotspot / Location (position, target, type, apartmentId)
- Booking (apartmentId, checkIn, checkOut, guests, status, guest info)

## Progressive Loading Principle

Follow the 4-layer Claude Code skills pattern:
1. YAML front matter only during skill discovery
2. Full skill.md only when selected
3. Reference files only when the skill explicitly needs them
4. CLAUDE.md as the central dispatcher
