---
name: booking-system
description: Used when implementing apartment availability checks, booking forms, Prisma models for bookings, API routes for reservations, or the full request-to-book flow in v1
---

## Goal
Enable real availability checking and booking creation for apartments directly from the 3D tour side panel.

## Phase 1: Schema
- Extend Prisma with Booking model linked to Apartment
- Fields: checkIn, checkOut, guests, totalPrice, status (pending/confirmed/cancelled), guestName, guestEmail

## Phase 2: API Routes
- GET /api/apartments/[id]/availability?from=&to=
- POST /api/bookings
- Return clear availability windows and conflict detection

## Phase 3: Frontend Panel
- ApartmentPanel shows price, amenities, date range picker, guest count
- On submit → call booking API → show success / error state
- Optionally trigger confirmation email later

## Phase 4: Data Flow
- Selected apartment ID comes from the teleport location
- Panel closes cleanly and can re-open on next apartment teleport

## Rules
- Booking and availability are required in v1 — do not defer them
- Always validate date ranges and prevent double-booking
- Keep the UI elegant and minimal; match luxury aesthetic
- Explicitly load references/booking-flow.md when implementing the end-to-end flow
