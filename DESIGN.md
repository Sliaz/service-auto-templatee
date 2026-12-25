# Design System — Atelier Cinetic

## Visual Direction (Replacement World)

- **Mode:** Persuade (local service business landing & booking).
- **World:** Precision architectural workshop — warm chalk-concrete canvas (`#F4F2EC`), deep obsidian stage (`#0E1116`), crisp white paper ledgers (`#FFFFFF` at 92% opacity over a living generative background), and a single signal-vermilion accent (`#C83E0B`, 5.75:1 contrast with white).
- **Signature Motion & Atmosphere:**
  - **Parting Bay-Door Intro (`AtelierCurtain.tsx`):** Full-screen obsidian double-gate reveal (`cubic-bezier(0.83, 0, 0.17, 1)`) parting smoothly on entry; skipped under `prefers-reduced-motion: reduce`.
  - **Scroll-Reactive Morphing Dot-Matrix (`ScrollMorphCanvas.tsx`):** Fixed HTML5 Canvas (~128 points) with gentle idle drift that morphs continuously through 5 automotive formations (Brake Rotor → Tire Tread Lattice → Twin Hydraulic Lifts → GPS Radar → Open Road Wave) as the page scrolls, dynamically reading `--color-ink` and `--color-brand` from CSS tokens.
  - **Smooth Scroll (`SmoothScrollProvider.tsx`):** Lenis inertia scrolling with smooth hash-anchor interception.
  - **Tactile Fill-Wipe Buttons (`Button.tsx` + `globals.css`):** Physical upward fill-wipe (`::before`), subtle vertical lift, and icon translation on hover.
- **White-label rule:** Every color token below is hydrated at runtime from Sanity `siteSettings.theme` onto CSS custom properties in `src/app/(site)/layout.tsx`.

## Color Tokens (Fara Cric Demo Defaults)

| Token | CSS Variable | Default Value | Role |
|---|---|---|---|
| Canvas | `--color-canvas` | `#F4F2EC` | Page background (warm architectural concrete) |
| Surface | `--color-surface` | `#FFFFFF` | Frosted-paper service ledgers, booking form, hours card |
| Ink | `--color-ink` | `#0E1116` | Primary text (carbon obsidian, >16:1 on surface) |
| Ink Muted | `--color-ink-muted` | `#4E5560` | Secondary descriptions & metadata (>7:1 on surface) |
| Line | `--color-line` | `#DCD8CE` | Warm 1px hairlines |
| Brand | `--color-brand` | `#C83E0B` | Signal vermilion primary CTA, active indicators, hover accents |
| Brand Foreground | `--color-brand-foreground` | `#FFFFFF` | Text on brand surfaces (5.75:1 WCAG AA) |
| Inverse | `--color-inverse` | `#0E1116` | Gate intro, header, hero, footer, mobile sticky bar |
| Inverse Ink | `--color-inverse-ink` | `#F4F2EC` | Text on inverse surfaces |
| Danger | `--color-danger` | `#B42318` | Validation errors and occupied (`OCUPAT`) slot state |

## Typography

- **Display (`--font-bricolage`):** `Bricolage Grotesque` (variable `opsz`, `latin` + `latin-ext` for Romanian diacritics, `-0.03em` tracking, `text-wrap: balance`).
- **Body (`--font-onest`):** `Onest` (`400`, `500`, `600`, `700`, `latin` + `latin-ext`).
- **Tabular Data (`--font-jetbrains-mono`):** `JetBrains Mono` (`tabular-nums`) for prices, durations, hours, license plates, phone numbers, GPS coordinates, and booking codes.

## Shipping Assets Provenance

- `public/demo/fara-cric-atelier.jpg`: AI-generated documentary workshop photograph (demo placeholder to be replaced with real shop photography).
