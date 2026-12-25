# Service Auto Template — Platformă Web White-Label

Platformă web modulară, **white-label**, construită pentru **service-uri auto, vulcanizări și ateliere locale** din România. Schimbarea brandului pentru un client nou se face integral din **Sanity CMS** și variabile de mediu — fără a modifica codul componentelor.

Include date demo preconfigurate (**Fără Cric**), sistem complet de **programări online** cu verificare de disponibilitate pe elevatoare/posturi de lucru, pagină publică de confirmare, **fișă PDF descărcabilă cu cod QR** și optimizare **SEO local** (`AutoRepair` JSON-LD).

---

## Funcționalități principale

- **White-label din CMS (`/studio`)** — nume firmă, logo, paletă completă de culori (hidratată ca variabile CSS semantice), secțiune Hero, servicii cu prețuri și durate, program de lucru, adresă, telefon, WhatsApp, recenzii, întrebări frecvente și pagini legale.
- **Mod demo instant (zero configurare)** — dacă variabilele Sanity nu sunt setate, aplicația pornește automat cu datele demo incluse și stocare în memorie pentru programări.
- **Programări online & disponibilitate reală** — formular validat strict cu `zod` (inclusiv formatare numere de înmatriculare RO și numere de telefon), sloturi calculate dinamic în funcție de program și numărul de elevatoare.
- **Confirmare publică + PDF cu cod QR** — fiecare programare primește un link securizat `/rezervare/[token]` și o fișă PDF generată server-side (`/api/bookings/[token]/pdf`) cu cod QR pentru check-in rapid în service (fără a expune rute interne precum `/studio`).
- **Protecție anti-abuz gratuită** — validare server-side, limitare de rată pe IP hash-uit (fără stocare de IP-uri brute) și suport opțional pentru **Cloudflare Turnstile** invizibil.
- **Mobile-first & accesibilitate** — bară rapidă jos pe mobil (*Sună / Traseu / Programează*), header adaptiv la scroll pe mobil, zone tactile de minimum `44px`, contrast WCAG AA și suport complet pentru `prefers-reduced-motion`.
- **SEO local automat** — metadate dinamice (`generateMetadata`), `sitemap.xml`, `robots.txt` și date structurate JSON-LD `AutoRepair` generate direct din Sanity.

---

## Stack tehnologic

| Strat | Tehnologii |
| --- | --- |
| **Framework** | Next.js 16 (App Router), React 19, TypeScript (`strict: true`) |
| **CMS** | Sanity v7 + `next-sanity` (Sanity Studio integrat la `/studio`) |
| **Stilizare** | Tailwind CSS v4 + variabile CSS semantice dinamice |
| **Formulare & Validare** | `react-hook-form`, `zod`, `@hookform/resolvers` |
| **PDF & QR** | `pdf-lib`, `@pdf-lib/fontkit`, `qrcode` |
| **UX & Scroll** | `lenis`, `lucide-react` |
| **Hosting** | Vercel (ISR + revalidare on-demand via webhook Sanity) |

---

## Structura proiectului

```text
src/
├── app/
│   ├── (site)/                         # Pagini publice (Acasă, Rezervare, Termeni, Confidențialitate)
│   ├── studio/                         # Sanity Studio integrat (/studio)
│   └── api/
│       ├── bookings/                   # Creare programări, disponibilitate & generare PDF
│       └── revalidate/                 # Webhook Sanity pentru revalidare on-demand
├── components/
│   ├── ui/                             # Primitive reutilizabile (Button, Field, OpenStatusLine, Turnstile)
│   ├── sections/                       # Secțiuni modulare (Hero, Servicii, Programare, Recenzii, Locație, FAQ)
│   ├── layout/                         # SiteHeader, SiteFooter, MobileStickyBar
│   └── motion/                         # SmoothScrollProvider, ScrollMorphCanvas
├── sanity/
│   ├── schemas/                        # Scheme strict tipate pentru documente și obiecte
│   ├── queries/                        # Interogări GROQ tipate
│   ├── lib/                            # Client Sanity, image builder, fetch helpers
│   └── demo/                           # Conținut demo fallback (Fără Cric)
├── lib/
│   ├── booking/                        # Logică programări, repository adapter, PDF/QR, rate-limit, Turnstile
│   ├── validation/                     # Scheme Zod, validare telefon și număr de înmatriculare RO
│   ├── color/                          # Verificare contrast paletă
│   └── seo/                            # JSON-LD AutoRepair, linkuri Google Maps, metadate
└── types/                              # Tipuri TypeScript partajate
scripts/
└── seed-demo.ts                        # Script pentru popularea inițială a Sanity cu date demo
```

---

## Rute disponibile

| Rută | Descriere |
| --- | --- |
| `/` | Pagina principală (Hero, Servicii, Programare, Recenzii, Locație & Program, FAQ) |
| `/rezervare/[token]` | Pagina publică de confirmare a programării |
| `/termeni-si-conditii` | Termeni și condiții |
| `/politica-de-confidentialitate` | Politică de confidențialitate |
| `/studio` | Panoul de administrare Sanity Studio |
| `GET /api/bookings/availability` | Returnează intervalele orare disponibile pentru o dată și un serviciu |
| `POST /api/bookings` | Validează și creează o programare nouă |
| `GET /api/bookings/[token]/pdf` | Generează și returnează fișa PDF de confirmare cu cod QR |
| `POST /api/revalidate` | Endpoint pentru webhook-ul Sanity (revalidare cache ISR) |

---

## Pornire locală

### Cerințe

- **Node.js** `20+`
- **npm** `10+`

### 1. Instalare și configurare

```bash
git clone https://github.com/Sliaz/service-auto-templatee.git
cd service-auto-templatee
npm install
cp .env.example .env.local
```

### 2. Rulare în modul dezvoltare

```bash
npm run dev
```

Deschide [http://localhost:3000](http://localhost:3000). Fără chei Sanity configurate în `.env.local`, aplicația va folosi automat conținutul demo integrat.

### 3. Conectare la Sanity CMS (opțional pentru local, recomandat pentru producție)

1. Creează un proiect în [Sanity Manage](https://www.sanity.io/manage) și adaugă `http://localhost:3000` (și domeniul de producție) la **CORS Origins** (cu *Allow credentials* activat).
2. Generează un token cu drepturi de **Editor** pentru salvarea programărilor și completează `.env.local`.
3. Populează dataset-ul cu datele demo inițiale:

```bash
npm run seed
```

4. Accesează [http://localhost:3000/studio](http://localhost:3000/studio) pentru a edita conținutul, culorile și programările.

---

## Variabile de mediu

Toate variabilele sunt documentate în [`.env.example`](.env.example).

| Variabilă | Publică | Rol |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Da | URL-ul public al site-ului (sitemap, robots, canonical, JSON-LD) |
| `NEXT_PUBLIC_SANITY_PROJECT_ID` | Da | ID-ul proiectului Sanity (gol = mod demo local) |
| `NEXT_PUBLIC_SANITY_DATASET` | Da | Dataset-ul Sanity (implicit `production`) |
| `NEXT_PUBLIC_SANITY_API_VERSION` | Da | Versiunea API Sanity (ex. `2026-01-01`) |
| `SANITY_API_WRITE_TOKEN` | **Nu** | Token server-only (Editor) pentru salvarea programărilor în Sanity |
| `SANITY_REVALIDATE_SECRET` | **Nu** | Secret partajat cu webhook-ul Sanity către `/api/revalidate` |
| `BOOKING_IP_HASH_SALT` | **Nu** | Salt pentru hash-uirea IP-urilor în rate-limiting (nu stochează IP-uri brute) |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | Da | Cheie publică Cloudflare Turnstile (opțională; goală = dezactivat) |
| `TURNSTILE_SECRET_KEY` | **Nu** | Cheie secretă server-only Cloudflare Turnstile |

> **Securitate:** Nu prefixa niciodată cu `NEXT_PUBLIC_` token-urile de scriere, secretele de webhook sau cheile private.

---

## Scripturi utile

```bash
npm run dev          # Server local de dezvoltare
npm run build        # Build de producție
npm run start        # Pornire build de producție
npm run lint         # Verificare ESLint
npx tsc --noEmit     # Verificare tipuri TypeScript
npm run seed         # Populare Sanity cu datele demo
```

---

## Deploy pe Vercel

1. Importă repository-ul în [Vercel](https://vercel.com/new).
2. Configurează variabilele de mediu din secțiunea [Variabile de mediu](#variabile-de-mediu) (cu `NEXT_PUBLIC_SITE_URL` setat pe domeniul final, ex. `https://domeniu.ro`).
3. În **Sanity Manage → API → Webhooks**, creează un webhook către:
   - **URL:** `https://domeniu.ro/api/revalidate`
   - **HTTP Method:** `POST`
   - **Secret:** aceeași valoare ca `SANITY_REVALIDATE_SECRET`
4. În **Sanity Manage → API → CORS Origins**, adaugă domeniul de producție cu *Allow credentials* bifat pentru a putea folosi `/studio`.

---

## Licență

Proiect privat. Toate drepturile rezervate.
