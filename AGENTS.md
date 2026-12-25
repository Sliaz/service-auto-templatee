# AGENTS.md — White-Label Local Business Platform

Instructions for AI coding agents working on this repository. This is a **solo-developer** project: do not add or enforce team workflows, branch-protection rituals, peer-review gates, or multi-developer conventions.

---

## 1. Project Identity & Core Principles

- **Product:** A modular, white-label website template for local service businesses (starting with auto repair and tire shops / vulcanizări in Bucharest).
- **Language:** All customer-facing UI copy, form validation errors, confirmation emails/PDFs, and SEO metadata must be in natural **Romanian**. Keep code, filenames, comments, and technical documentation in **English**.
- **Zero-rewrite rebranding:** Swapping to a new client or demo must only require updating content and theme settings in **Sanity CMS** (and environment variables), never editing component logic or hardcoding business data.
- **Don't reinvent the wheel:** Use **Sanity Studio** (`/studio`) for all content management, **Vercel** for hosting/ISR/image optimization, and established libraries (`zod`, `react-hook-form`, `next-sanity`) instead of custom admin panels, custom CMS tables, or keep-alive hacks.

---

## 2. Tech Stack & Architecture

- **Framework:** Next.js (App Router), React, TypeScript (`strict: true`).
- **CMS:** Sanity CMS (`next-sanity`) mounted at `/studio`. All business content (name, logo, palette tokens, hero copy, services, pricing, working hours, address, phone, WhatsApp, gallery images, FAQs, testimonials) must come from typed Sanity schemas.
- **Bookings Storage:** Keep booking persistence decoupled behind a dedicated repository/adapter module in `src/lib/booking/` so the backend can use Sanity for lightweight demos or swap cleanly to a relational database (e.g., PostgreSQL via Neon/Supabase) for production clients with real calendar traffic. Confirm the storage target before implementing booking mutations.
- **Styling:** Tailwind CSS with semantic CSS custom properties (`--color-canvas`, `--color-surface`, `--color-ink`, `--color-brand`, `--color-brand-foreground`, etc.) hydrated from Sanity theme settings at the root layout. Never hardcode brand hex colors or business copy inside UI components.
- **Deployment:** Vercel (Server Components by default, ISR / on-demand revalidation via Sanity webhook, `next/image` with `cdn.sanity.io`).
- **Environment Variables:** Always keep `.env.example` updated whenever a new environment variable is introduced or renamed, using clear placeholder values and no real secrets.
- **Local SEO:** Every deployment must include dynamic `generateMetadata`, `sitemap.ts`, `robots.ts`, and `LocalBusiness` / `AutoRepair` JSON-LD structured data populated from Sanity.

### Folder Structure

Keep responsibilities strictly separated:

```text
src/
├── app/                  # App Router pages, layouts, metadata, API routes, /studio
│   ├── (site)/           # Public customer-facing pages
│   ├── studio/           # Embedded Sanity Studio (/studio)
│   └── api/              # Route handlers (bookings, webhooks, PDF/QR confirmation)
├── components/
│   ├── ui/               # Reusable, business-agnostic primitives (Button, Input, Field, Modal)
│   ├── sections/         # Modular page sections driven by Sanity props (Hero, Services, Hours, FAQ, Booking)
│   └── layout/           # Header, Footer, MobileStickyBar
├── sanity/
│   ├── schemas/          # Strictly typed Sanity document & object schemas
│   ├── lib/              # Sanity client, image URL builder, live/fetch helpers
│   └── queries/          # Colocated GROQ queries with explicit TypeScript return types
├── lib/
│   ├── validation/       # Zod schemas (booking form, Romanian license plate formatting/validation)
│   ├── booking/          # Booking domain logic, storage adapter, confirmation/PDF/QR generation
│   └── seo/              # JSON-LD builders and metadata helpers
├── hooks/                # Client-side UI/form hooks only
└── types/                # Shared TypeScript domain types
```

### Code Quality & Separation of Concerns

- **No business logic in UI components:** Keep GROQ queries in `src/sanity/queries/`, validation in `src/lib/validation/`, and domain/PDF/QR logic in `src/lib/`. Components receive typed props and render UI.
- **No duplication:** Extract shared UI primitives (buttons, inputs, form fields) and shared helpers rather than copying markup or logic across sections.
- **No over-engineering:** Avoid unnecessary abstractions, premature state-management libraries, or wrapper layers that add indirection without value.
- **Strict TypeScript:** Never use `any`, `@ts-ignore`, or unvalidated `as` casts on external data. Validate all form inputs, API payloads, and webhook bodies with `zod`.
- **Readable JSX:** Place one prop or meaningful JSX element per line when components are dense. Wrap conditionals and mapped children cleanly across lines. Never leave compressed one-line JSX or opaque inline event handlers in shared components.

---

## 3. Design & UX Standards (`impeccable.style` + Mobile-First)

This project uses **`impeccable.style`** (`npx impeccable install` / `/impeccable init`). Every visual change must feel authentic, tactile, and bespoke—never generic AI output.

### Anti-AI-Slop Rules (Strictly Enforced)

- **No generic typography:** Do not default to `Inter` everywhere. Use intentional font pairings (e.g., a strong industrial/editorial display or sans + clean tabular mono for plates, prices, and hours) via `next/font`.
- **No cliché palettes:** Never use purple-blue gradients, neon glows, or generic SaaS dark-mode tropes. Use grounded, high-contrast palettes tailored to automotive/local trade trust (clean off-whites/charcoal, asphalt neutrals, sharp signal accents).
- **No nested cards:** Never stack cards inside cards. Use spacing, hairlines, surface contrast, or clear typographic hierarchy instead.
- **No icon-in-rounded-square spam:** Do not put a small icon inside a rounded colored box above every heading or feature item.
- **No decorative pill/badge clutter:** Reserve badges/pills for genuine status or compact categories.

### Mandatory `impeccable.style` Verification

Before considering any new page, section, or visual component complete, run the `impeccable` workflow:
1. `/impeccable critique` — evaluate visual hierarchy, authenticity, and AI-slop clichés.
2. `/impeccable audit` — verify contrast, spacing rhythm, and accessibility.
3. `/impeccable polish` (and `/impeccable typeset` / `/impeccable layout` when adjusting typography or grid structure).

### Mobile-First & Accessibility Baseline

- **Phone-first UX:** Most local auto-service customers visit on mobile while on the road. Prioritize tap-to-call (`tel:`), tap-to-navigate (Google Maps/Waze), clear opening hours, and fast above-the-fold booking access.
- **Touch targets & inputs:** Minimum `44px` height on all buttons, links in action bars, and form inputs.
- **Accessibility:** Semantic HTML landmarks, real `<label>` associations, visible `:focus-visible` outlines, WCAG AA contrast, and `prefers-reduced-motion: reduce` support on all transitions.
- **Native semantics:** Never replace native `<button>`, `<a href>`, `<select>`, or `<input>` semantics with clickable `<div>` elements.

---

## 4. Security & Booking Flow Rules

- **Never expose admin/CMS routes in public outputs:** Public booking confirmations, PDFs, emails, and **QR codes** must NEVER contain links to `/studio` or `/admin`.
- **QR codes:** Encode only an opaque, non-guessable public booking reference or signed verification token (e.g., `/rezervare/[token]` or plain booking code for shop check-in), exposing only minimal non-sensitive status data.
- **Secret isolation:** Never expose `SANITY_API_WRITE_TOKEN`, database credentials, webhook secrets, or email/SMS provider keys to client components (`NEXT_PUBLIC_*` is strictly for public non-secret config like `SANITY_PROJECT_ID` and `SANITY_DATASET`).
- **Public endpoint hardening:** Validate all booking submissions server-side with `zod`, sanitize user-provided strings before rendering PDFs/emails, and include basic spam/rate-limit protection on public booking routes.
- **Input ergonomics:** Format and validate domain-specific inputs cleanly (e.g., Romanian license plates like `B 123 ABC` / `IF 01 XYZ`, phone numbers) without blocking legitimate edge cases (e.g., foreign or temporary plates when allowed).

---

## 5. Agent Workflow & Automation

Follow this loop on every task without needing micro-management:

1. **Read before editing:** Inspect existing files, `package.json`, `tsconfig.json`, Sanity schemas, and relevant components before writing code. Never guess file paths, schema field names, or prop types. Check `node_modules/next/dist/docs/` if using Next.js APIs that may differ from older versions.
2. **Plan concisely:** Identify the exact schemas, queries, validation, and components touched. Keep changes minimal and modular.
3. **Implement cleanly:** Update Sanity schemas → GROQ queries/types → validation/domain logic → UI components → `.env.example` (if new env vars were added). Ensure any new text, image, or setting is CMS-driven rather than hardcoded.
4. **Self-verify before finishing:**
   - Run typecheck (`npx tsc --noEmit`), lint (`npm run lint`), and production build (`npm run build`).
   - Fix **all** TypeScript, ESLint, Next.js Image/Link, and build errors before reporting completion.
   - For UI work, run the `impeccable` checks (`/impeccable critique`, `/impeccable audit`, `/impeccable polish`) and verify mobile + desktop layouts.
5. **Safety:** Never run destructive git or filesystem commands (`git reset --hard`, `rm -rf` on project directories, discarding uncommitted work). Never commit or push unless explicitly asked.


<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
