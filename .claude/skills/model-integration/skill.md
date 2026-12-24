---
name: model-integration
description: Used when loading, optimizing, or interacting with the single large resort GLB model, setting up useGLTF, named meshes, materials, or performance considerations for the 3D scene
---

## Goal
Reliably load and display one large optimized GLB of the entire resort with good performance and optional named-mesh interaction.

## Phase 1: Loading
- Use useGLTF from @react-three/drei
- Place the model at the correct origin and scale
- Enable shadows on relevant meshes

## Phase 2: Naming & Interaction
- Expect clear object names inside the GLB (Apartment_01, Pool_Main, Lounge_Bar, etc.)
- Optionally make specific meshes clickable to trigger apartment panels or info points

## Phase 3: Performance
- Prefer Draco-compressed GLB + KTX2 textures when available
- Keep draw calls and polygon count reasonable for web
- Use Suspense + loading screen while the model loads

## Phase 4: Environment
- Pair the model with Environment, Sky, soft ContactShadows, and light post-processing (Bloom + Vignette)

## Rules
- The project uses exactly one big GLB — do not split into multiple models unless explicitly requested later
- Never hard-code complex material overrides unless the user provides specific direction
- When performance issues appear, first check polycount, texture sizes, and shadow map resolution
- Load references/stack.md if needing exact package versions or Canvas settings
