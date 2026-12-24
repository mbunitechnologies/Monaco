# Locations / Hotspots Schema

```ts
type Location = {
  id: string
  name: string
  position: [number, number, number]  // camera position
  target: [number, number, number]    // look-at point
  type: 'teleport' | 'apartment' | 'poi'
  apartmentId?: string
}
```

## Conventions
- Position is roughly eye-height (y ≈ 1.6–2.2)
- Target is usually slightly lower and toward the point of interest
- Apartment locations should set type: 'apartment' and provide apartmentId
- Keep the list small and curated for v1 (8–15 locations max)
