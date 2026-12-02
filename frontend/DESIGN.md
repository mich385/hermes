# Hermes Dispatch — Design System

Theme: **Light** (Monochrome editorial, left-aligned, text-forward, restrained)

## Palette: Light
- Background: `#F7F6F3`
- Surface: `#FFFFFF`
- Text: `#111111`
- Muted text: `#6A6862`
- Border: `#DAD8D2`
- Accent (blackish): `#141414`
- Text on accent: `#F7F6F3`
- Error: `#B42318`
- Success: `#1F7A4D`

## How the Accent Is Used
- Primary button: accent fill (`#141414`), text-on-accent label (`#F7F6F3`)
- Secondary button: 1px border (`#DAD8D2`), no fill
- Links: accent color, always underlined
- Emphasis: one inverted block (accent fill) per screen at most
- Focus ring: 2px solid `#141414`, 2px offset, on every interactive element
- Error and success colors are for messages and validation only, never decoration

## Typography
- Headings: `Bricolage Grotesque`, weights 600–700, tracking `-0.02em`
- Body: `IBM Plex Sans`, weight 400, `16px` base, line-height `1.6`
- Mono (codes, numbers, small labels): `IBM Plex Mono`
- Scale: `12 / 14 / 16 / 20 / 28 / 40 / 64`
- Small labels: uppercase, `12px`, tracking `+0.06em`, weight `500`

## Shape & Elevation
- Radius: `2px` on inputs, buttons, and surfaces. Nothing fully rounded except avatars.
- Borders: `1px solid #DAD8D2`
- Shadows: none. Elevation is shown with borders or surface color change.

## Spacing & Layout
- Spacing scale: `4 / 8 / 12 / 16 / 24 / 32 / 48 / 64 / 96`
- Max content width: `1120px`
- Left-aligned by default, asymmetric splits (5/7 or 7/5) over symmetric grids
- Density: medium. Generous section spacing, compact within components.
- Hero image: Split layout with a bordered placeholder (`1200x800`) for a real courier vehicle in motion photo.

## Motion
- `150ms ease-out` for hover and focus changes
- No scroll-triggered fade-ups, no parallax
- Respect `prefers-reduced-motion`

## Implementation
- Tailwind CSS v4 via `@tailwindcss/vite`
- Design tokens defined as CSS custom properties and `@theme` in `src/index.css`
- Fonts loaded via Google Fonts in `index.html`
