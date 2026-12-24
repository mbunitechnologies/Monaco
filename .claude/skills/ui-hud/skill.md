---
name: ui-hud
description: Used when building the Tour HUD, current location display, teleport menu, apartment detail side panel, loading screen, or any non-3D overlay UI for the virtual walkthrough
---

## Goal
Provide clean, luxurious overlay UI that does not fight with the 3D scene: location name, teleport menu, and apartment booking panel.

## Phase 1: Tour HUD
- Fixed or floating display of current location name
- Compact teleport menu listing key areas (Entrance, Main Pool, Spa, Apartments…)
- Mobile-friendly (simplified on small screens)

## Phase 2: Apartment Panel
- Slide-over or elegant modal triggered by apartment teleports
- Shows name, description, size, amenities, price
- Contains the booking form (dates + guests + submit)

## Phase 3: Loading & Polish
- Full-screen loading state while GLB loads
- Subtle transitions and backdrop blur where appropriate
- Consistent warm/gold accent color matching hotspot style

## Rules
- UI must never block the 3D canvas unintentionally
- Prefer pointer-events management so 3D remains interactive when panel is closed
- Keep all text and controls high-contrast and accessible
- Do not introduce heavy UI libraries unless requested
