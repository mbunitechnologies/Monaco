---
name: 3d-tour
description: Used when implementing the virtual walkthrough, guided teleport system, smooth camera paths, CameraControls transitions, teleport hotspots, or location-based navigation in the resort
---

## Goal
Deliver a polished guided teleport experience with smooth camera paths between predefined locations (entrance, pools, lounges, apartments).

## Phase 1: Location System
- Maintain a typed locations array (id, name, position, target, type, apartmentId)
- Support three types: teleport, apartment, poi

## Phase 2: Camera Controller
- Use @react-three/drei CameraControls as the default controller
- Implement smooth setLookAt transitions (target duration ~2–2.5 seconds)
- Disable free roaming as the primary interaction; allow limited look-around after arrival

## Phase 3: Teleport Hotspots
- Render elegant, non-intrusive markers at each location
- On click → trigger camera transition + update current location state
- When type === "apartment", also open the ApartmentPanel

## Phase 4: Integration
- Wire currentLocation state through Experience → CameraController → TeleportHotspots → TourHUD
- Ensure transitions feel luxurious (ease, no jarring cuts)

## Rules
- Always prefer guided teleport + smooth paths over free first-person walking for v1
- Never use raw OrbitControls as the primary navigation
- Keep hotspot visuals subtle and on-brand (gold / warm metallic accents)
- Explicitly load references/locations-schema.md when editing location data shape
