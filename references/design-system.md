# Design System – Solara Inspired (Luxury Coastal Resort)

Extracted and adapted from [Solara by Karim Exclusives](https://karimexclusives.com/projects/solara) for the Luxury Resort Virtual Walkthrough project.

## Brand Personality
Calm • Sophisticated • Coastal • Exclusive • Timeless

Dark, immersive atmosphere with soft contrast. Feels like evening light on the ocean — deep greens and teals, warm off-whites, restrained elegance.

---

## Color Palette

### Primary
| Token              | Hex       | Usage                              |
|--------------------|-----------|------------------------------------|
| `--color-bg`       | `#0B2E2B` | Main background, full-screen scenes |
| `--color-bg-deep`  | `#071F1D` | Deeper sections, overlays          |
| `--color-surface`  | `#E8ECE6` | Cards, form panels, side panels    |
| `--color-surface-elevated` | `#F4F6F3` | Elevated cards, inputs             |

### Accent & Interactive
| Token              | Hex       | Usage                              |
|--------------------|-----------|------------------------------------|
| `--color-accent`   | `#75846D` | Primary buttons, hotspots, links   |
| `--color-accent-hover` | `#65735E` | Button hover                       |
| `--color-gold`     | `#C9A86C` | Luxury accents, teleport markers, highlights |

### Text
| Token              | Hex       | Usage                              |
|--------------------|-----------|------------------------------------|
| `--color-text`     | `#F7F7F7` | Primary text on dark               |
| `--color-text-muted` | `#B8C0B6` | Secondary text on dark             |
| `--color-text-on-light` | `#1A2E2B` | Text on light surfaces           |
| `--color-text-muted-on-light` | `#5A6B66` | Secondary on light                 |

### Borders & Dividers
- `--color-border` : `rgba(255,255,255,0.12)`
- `--color-border-light` : `rgba(26,46,43,0.12)`

---

## Typography

### Font Stack
- **Display / Headings**: Elegant serif or high-contrast sans (e.g. `Playfair Display`, `Cormorant Garamond`, or system serif fallback)
- **UI / Body**: Clean modern sans — `Inter`, `Roboto`, or `system-ui`

### Scale
| Element            | Size          | Weight     | Letter Spacing | Notes                     |
|--------------------|---------------|------------|----------------|---------------------------|
| Hero Title         | 3.5–5rem      | 400–500    | 0.02–0.06em    | Uppercase or title case   |
| Section Heading    | 1.75–2.25rem  | 500        | 0.01em         |                           |
| Body               | 1rem          | 400        | normal         | Line-height 1.6           |
| Small / Caption    | 0.8125rem     | 400        | 0.02em         |                           |
| Button / Label     | 0.875rem      | 500        | 0.04em         | Uppercase optional        |

---

## Spacing & Layout

- Base unit: `4px`
- Section padding: `80px – 120px` vertical on desktop
- Card / Panel padding: `24px – 32px`
- Border radius:
  - Buttons & inputs: `6px – 8px` (slightly soft)
  - Cards / Panels: `12px – 16px`
  - Pills / Chips: `100px` (fully rounded)

---

## Components

### Buttons
- **Primary**: Background `--color-accent`, text white, soft hover darken
- **Secondary / Ghost**: Transparent + light border, text `--color-text`
- Height: ~44–48px
- Padding: `12px 28px`
- Transition: `150–200ms ease`

### Form / Side Panel
- Background: `--color-surface` or slightly transparent with backdrop-blur
- Inputs: light background, subtle bottom border or soft outline
- Labels: small, muted, uppercase tracking
- Focus state: accent color ring

### Teleport Hotspots (3D)
- Color: `--color-gold` with soft emissive glow
- Shape: thin ring or elegant minimal marker
- Label: small dark pill with white text + backdrop blur

### Tour HUD
- Semi-transparent dark bar or floating elements
- High contrast text
- Minimal chrome so the 3D scene remains the hero

---

## Motion & Interaction

- Camera transitions: 2.0 – 2.5 seconds, smooth ease
- UI panels: gentle slide + fade (300–400ms)
- Hover states: subtle scale (1.02) or opacity shift
- Avoid harsh animations — everything should feel calm and expensive

---

## 3D Scene Guidance

- Lighting: soft warm key light + cool fill (sunset / golden hour feel)
- Post-processing: gentle Bloom + Vignette
- Shadows: soft ContactShadows
- Environment: subtle coastal / sunset HDRI

---

## Do’s and Don’ts

**Do**
- Keep large areas of deep teal/green breathing room
- Use gold sparingly as a luxury accent
- Prioritize legibility with high contrast text
- Make the 3D experience the hero; UI should support, not compete

**Don’t**
- Use pure black or pure white as dominant colors
- Overcrowd the HUD
- Introduce bright saturated colors
- Use sharp, aggressive motion

---

## Implementation Notes (Tailwind / CSS Variables)

```css
:root {
  --color-bg: #0B2E2B;
  --color-bg-deep: #071F1D;
  --color-surface: #E8ECE6;
  --color-accent: #75846D;
  --color-gold: #C9A86C;
  --color-text: #F7F7F7;
  --color-text-on-light: #1A2E2B;
}
```

This system is intentionally restrained so the virtual walkthrough and the architecture remain the focus while still feeling premium and on-brand with Solara’s coastal luxury aesthetic.
