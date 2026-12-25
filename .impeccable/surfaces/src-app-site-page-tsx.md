---
version: 1
slug: "src-app-site-page-tsx"
primary_target: "src/app/(site)/page.tsx"
related_targets: []
---

# Surface brief: Fara Cric homepage

Scope: `/` homepage of the white-label template, first rendered for the demo shop Fara Cric - Service auto rapid (Bucharest). Every fact comes from Sanity (or the demo fallback content until Sanity is connected).
Mode: Persuade (the visitor decides and acts: call, navigate, book).
Audience: Bucharest drivers on phones, often outdoors; also shop owners judging the demo.
Job: in seconds, believe "this is fast" and "this is a proper, trustworthy shop", then call, navigate, or book a slot.
Proof: price ranges per service ("de la X lei"), duration per service (30-60 min), live open/closed status with today's hours. No reviews, ratings, certifications, or badges.
Must not feel: corporate/dealership/SaaS, posed stock mechanics, dark tuning-garage aggression, classifieds clutter.
Quality bar: Norauto.ro and Vulco.ro (clean national chain sites with clear prices and booking).
Constraints: AGENTS.md anti-slop rules (no Inter, no nested cards, no icon-in-rounded-square tiles, no badge clutter), 44px targets, WCAG AA across CMS palettes, Romanian copy.

## Direction contract

THESIS: The category standard, played straight at chain-site craft: a real workshop photo, one signal-yellow action, and a clean services list with prices and durations. It refuses the category's cheap habits: icon tiles, slogans like "profesionalism și calitate", badge clutter, and all-dark pages.

OWN-WORLD: Asphalt ink (#15181C) and cool concrete off-white (#F1F2F0) with white surfaces and hairline rules (#D6D9DC). One signal yellow (#FFC400) used only for the primary action and the open-now state. Archivo throughout: condensed heavy caps for headings, normal width for body, tabular figures for prices, durations, and hours. Square-ish 4px corners, no shadows except the sticky bar.

STORY: The visitor sees a real garage and "Service auto rapid", sees "Deschis acum · până la 19:00", taps Programează or Sună. If they scroll: quick jobs with time and price, the other services, a short booking form that formats the plate as they type, hours with today marked, map with Google Maps/Waze, FAQ, footer.

FIRST VIEWPORT: Mobile 390x844: compact header (name + call button), then the photo filling about 70% of the height with a bottom-weighted scrim. On it: open/closed line, H1 in condensed caps at about 44px, one line of subcopy, a full-width yellow Programează button and an outlined Sună button. The sticky bottom bar (Sună · Traseu · Programează) appears after the hero scrolls away. Desktop: photo full-bleed at about 78vh, text block left-aligned in the darker left half.

FORM: Category standard (canon), chosen by the user on the decision page. seed:01df2d831da36498. Canon card: "The usual". Signature interaction: tapping a service row's "Programează" preselects that service in the form, scrolls to it, and shows the matching duration and next slots.

FINISH: "unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance"

## Open decisions
- Real shop photos replace `public/demo/fara-cric-atelier.jpg` (AI-generated demo material).
- QR check-in on confirmation is deferred to the confirmation/PDF task.
