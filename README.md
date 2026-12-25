# Service Auto Template — Platformă Web White-Label

Platformă web modernă, **white-label**, dezvoltată pentru **service-uri auto, vulcanizări și ateliere locale**. Arhitectura modulară permite adaptarea completă a identității vizuale și a conținutului pentru orice atelier, direct din panoul de administrare CMS, fără rescriere de cod.

---

## Caracteristici principale

- **Rebranding complet din CMS** — identitate vizuală, logo, paletă dinamică de culori, texte, servicii, tarife, program de lucru, adresă, recenzii, întrebări frecvente și pagini legale administrate centralizat.
- **Sistem de programări online** — selectare serviciu, dată și interval orar în funcție de disponibilitatea reală a atelierului, cu validare inteligentă pentru numere de înmatriculare și date de contact.
- **Confirmare digitală & fișă PDF cu cod QR** — fiecare programare generează o pagină dedicată de confirmare și o fișă PDF descărcabilă cu cod QR pentru check-in rapid la recepție.
- **Experiență Mobile-First** — concepută pentru clienții aflați pe drum: apelare rapidă, navigare directă către locație (Google Maps), header adaptiv la scroll și bară de acțiuni rapide pe mobil.
- **Performanță & Accesibilitate** — randare optimizată server-side, imagini responsive, contrast ridicat (WCAG AA), navigare completă din tastatură și respectarea preferinței `prefers-reduced-motion`.
- **SEO local integrat** — metadate dinamice, `sitemap.xml`, `robots.txt` și date structurate JSON-LD (`AutoRepair`) pentru vizibilitate ridicată în căutările locale.

---

## Tehnologii utilizate

| Categorie | Tehnologii |
| --- | --- |
| **Framework** | Next.js (App Router), React, TypeScript (`strict`) |
| **CMS** | Sanity CMS (integrat) |
| **Stilizare** | Tailwind CSS + variabile CSS semantice |
| **Formulare & Validare** | React Hook Form, Zod |
| **Documente & QR** | Generare PDF server-side (`pdf-lib`) & coduri QR |
| **Hosting & Livrare** | Vercel (ISR + optimizare automată a resurselor) |

---

## Structură generală

```text
src/
├── app/            # Pagini App Router, layout-uri, metadate și rute server
├── components/     # Componente UI reutilizabile, secțiuni modulare și layout
├── sanity/         # Scheme de conținut, interogări tipate și client CMS
├── lib/            # Validări, logică de programări, generare PDF/QR și SEO
└── types/          # Tipuri TypeScript partajate
```

---

## Pornire locală

### Cerințe

- **Node.js** `20+`
- **npm** `10+`

### Instalare și rulare

```bash
npm install
cp .env.example .env.local
npm run dev
```

Aplicația va fi disponibilă local la `http://localhost:3000`. Fără configurarea unui proiect CMS extern, rulează automat cu setul de date demo inclus.

### Comenzi disponibile

```bash
npm run dev          # Server local de dezvoltare
npm run build        # Build de producție
npm run start        # Pornire build de producție
npm run lint         # Verificare ESLint
npx tsc --noEmit     # Verificare tipuri TypeScript
```

---

## Configurare & Deployment

Configurarea variabilelor de mediu necesare pentru conectarea CMS-ului și publicarea în producție se face pornind de la șablonul `.env.example`, conform documentației de livrare a proiectului.

---

## Licență

Proiect proprietar. Toate drepturile rezervate.
