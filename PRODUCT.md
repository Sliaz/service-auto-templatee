# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Primary: drivers in Bucharest who need a local auto service shop.** They are usually on a phone, often on the road or right after a problem (a flat tire, a warning light, the seasonal tire-change deadline, an ITP coming due). Their job: in seconds, confirm the shop does what they need, see if it's open, check roughly what it costs, then call, navigate there, or book a slot.
- **Secondary: local shop owners being pitched.** The developer shows them a fictional demo shop. They judge whether the site looks like *their* trade, done properly, and whether it would bring in calls and bookings.
- **Secondary: content editors.** Mostly the developer, who manages content for each client in Sanity Studio. Shop owners may edit small things (hours, prices, holiday closures), so those fields must be easy for non-technical people to find and safe to change.

## Product Purpose

A modular, white-label website template for local auto service businesses, starting with tire shops (vulcanizări) and general repair shops in Bucharest. Each client deployment is a fast, mobile-first local site that turns visits into phone calls, navigation, and bookings, and ranks in local search. Success means:
- A new client or demo can be set up purely through Sanity content, theme settings, and environment variables, with no component edits.
- Visitors reach a call, directions, or booking within the first screen.
- Shop owners recognize their own business in the demo.

## Positioning

A solo developer's productized template built specifically for Romanian auto trades, not a generic site builder. It ships Romanian-native copy and domain inputs (license plate formats like `B 123 ABC` / `IF 01 XYZ`, Romanian phone numbers), seasonal tire-change and tire-storage flows, local SEO (`AutoRepair` JSON-LD), and booking confirmations with check-in QR codes. Each client is rebranded through the CMS rather than rebuilt.

## Operating Context

- Visitors arrive from Google Search/Maps or shared links, mostly on mobile, and act through `tel:`, Google Maps/Waze, WhatsApp, or the booking form.
- Demand is strongly seasonal: spring and autumn tire-change rushes create spikes in bookings and in tire-storage pickups and drop-offs.
- Shop check-in uses the booking code or QR code from the confirmation (PDF/email).
- Content operations happen in the embedded Sanity Studio at `/studio`. Hosting runs on Vercel with ISR and on-demand revalidation from a Sanity webhook.

## Capabilities and Constraints

**Services the template supports from day one** (each client enables the ones it offers through the CMS):
- Seasonal tire change (schimb anvelope vară/iarnă)
- Tire storage (hotel de anvelope)
- Wheel balancing, alignment, and puncture repair
- General mechanical service (oil change, brakes, diagnostics)
- ITP / periodic technical inspection
- Quote/callback requests with no slot booking, for jobs that can't be scheduled blindly

**Technical constraints:**
- Next.js App Router, React, strict TypeScript, Tailwind CSS v4, Sanity (`next-sanity`), Vercel.
- All business content and theme tokens come from Sanity. No business data or brand colors are hardcoded in components.
- Semantic CSS custom properties (`--color-canvas`, `--color-surface`, `--color-ink`, `--color-brand`, `--color-brand-foreground`, …) are set from Sanity theme settings at the root layout, so every visual system must work across client palettes.
- Customer-facing copy, validation errors, emails/PDFs, and SEO metadata are in natural Romanian. Code and docs are in English.
- Public outputs (confirmations, PDFs, emails, QR codes) never link to `/studio` or `/admin`. QR codes encode only an opaque booking reference or token.
- Plate and phone inputs must format and validate Romanian values without blocking foreign or temporary plates where the client allows them.

**Booking storage (decided):**
- A modular storage adapter in `src/lib/booking/` behind one repository interface.
- Demo: bookings persist to Sanity (`booking` documents written server-side with `SANITY_API_WRITE_TOKEN`). Until the real Sanity project is connected, a mock/local fallback adapter is used automatically.
- Production clients can swap to PostgreSQL (Neon/Supabase) by adding a new adapter, with no UI or API changes.

**Scheduling model (decided):**
- 2 service bays/lifts (posturi/elevatoare) per shop by default, configurable in the CMS.
- Indicative durations of 30–60 minutes per service, set per service in the CMS. A slot is available while fewer bookings than bays overlap it.
- Times shown to customers are indicative; the shop confirms by phone when needed.

## Brand Commitments

- The template itself has no customer-facing brand. Each deployment carries the client's name, logo, and palette from Sanity.
- The voice is natural, direct Romanian, the way a trustworthy local mechanic talks: plain, concrete, and free of corporate or translated-English phrasing.
- The first deployment is a **fictional demo shop** used to pitch Bucharest vulcanizări and service shops: **Fara Cric - Service auto rapid** (București). Its pitch is speed: quick, no-fuss jobs done while the customer waits.
- Demo-specific services, in addition to the generic set the template supports: **Schimb ulei**, **Schimb filtre**, **Frâne**, **Diagnoză rapidă**.

## Evidence on Hand

- No real client content, photos, testimonials, reviews, or pricing exist yet.
- Demo content for Fara Cric must be realistic (plausible address area, hours, prices, durations) but clearly fictional. Don't invent reviews or testimonials, Google ratings, certifications, awards, or brand partnerships.
- Placeholder prices should be realistic Bucharest ranges and must be editable in the CMS.

## Product Principles

1. **Action within one thumb's reach.** Call, navigate, and book are always one tap away on mobile. Hours and open/closed status are never more than a glance away.
2. **Content is configuration.** If something differs between two shops, it belongs in Sanity, not in code.
3. **Speak the trade, in Romanian.** Use the real service names, plate formats, and seasonal rhythms of Bucharest auto shops, not generic "services" boilerplate.
4. **Trust through specifics.** Concrete prices, hours, address, and what to bring do more for trust than claims and superlatives.
5. **Safe by default.** Public surfaces expose only what a customer needs. Admin access and secrets never leak.

## Accessibility & Inclusion

- WCAG 2.2 AA contrast. Contrast must hold for every client palette coming from the CMS.
- Minimum 44px touch targets on buttons, action-bar links, and form inputs.
- Semantic landmarks, real `<label>` associations, visible `:focus-visible` outlines, native controls only, and `prefers-reduced-motion: reduce` support.
- Usable one-handed and outdoors in bright light, on mid-range Android phones over mobile data.
