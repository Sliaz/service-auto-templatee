import { defineField, defineType } from "sanity";

export const SERVICE_CATEGORIES = [
  { title: "Lucrări rapide", value: "rapid" },
  { title: "Anvelope", value: "anvelope" },
  { title: "Mecanică", value: "mecanica" },
  { title: "Inspecție / ITP", value: "inspectie" },
] as const;

export const SERVICE_ICONS = [
  { title: "Ulei", value: "oil" },
  { title: "Filtru", value: "filter" },
  { title: "Frâne", value: "brake" },
  { title: "Diagnoză", value: "diagnostic" },
  { title: "Anvelope", value: "tire" },
  { title: "Depozitare", value: "storage" },
  { title: "Echilibrare", value: "balance" },
  { title: "Geometrie", value: "alignment" },
  { title: "Inspecție", value: "inspection" },
  { title: "Mecanică", value: "wrench" },
] as const;

export const BOOKING_MODES = [
  { title: "Programare pe oră", value: "slot" },
  { title: "Cerere de ofertă / te sunăm", value: "quote" },
] as const;

export const BOOKING_STATUSES = [
  { title: "Nouă", value: "new" },
  { title: "Confirmată", value: "confirmed" },
  { title: "Finalizată", value: "done" },
  { title: "Anulată", value: "cancelled" },
] as const;

export const siteSettings = defineType({
  name: "siteSettings",
  title: "Date firmă",
  type: "document",
  groups: [
    { name: "business", title: "Firmă", default: true },
    { name: "hours", title: "Program" },
    { name: "legal", title: "Legal" },
    { name: "theme", title: "Temă" },
    { name: "seo", title: "SEO" },
  ],
  fields: [
    defineField({ name: "businessName", title: "Nume firmă", type: "string", group: "business", validation: (rule) => rule.required() }),
    defineField({ name: "tagline", title: "Slogan scurt", type: "string", group: "business", description: "Ex. „Service auto rapid”." }),
    defineField({ name: "logo", title: "Logo (opțional)", type: "imageWithAlt", group: "business" }),
    defineField({
      name: "phone",
      title: "Telefon",
      type: "string",
      group: "business",
      description: "Format internațional, ex. +40721000412.",
      validation: (rule) => rule.required().regex(/^\+\d{8,15}$/, { name: "telefon internațional" }),
    }),
    defineField({
      name: "whatsapp",
      title: "WhatsApp (opțional)",
      type: "string",
      group: "business",
      validation: (rule) => rule.regex(/^\+\d{8,15}$/, { name: "telefon internațional" }),
    }),
    defineField({ name: "email", title: "Email (opțional)", type: "string", group: "business" }),
    defineField({ name: "address", title: "Adresă", type: "address", group: "business", validation: (rule) => rule.required() }),
    defineField({
      name: "bays",
      title: "Posturi de lucru (elevatoare)",
      type: "number",
      group: "hours",
      description: "Câte mașini pot fi lucrate în același timp. Folosit la calculul orelor libere.",
      initialValue: 2,
      validation: (rule) => rule.required().integer().min(1).max(20),
    }),
    defineField({
      name: "slotStepMinutes",
      title: "Pas ore programare (minute)",
      type: "number",
      group: "hours",
      initialValue: 30,
      options: { list: [15, 20, 30, 60] },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "bookingDaysAhead",
      title: "Câte zile în avans se pot face programări",
      type: "number",
      group: "hours",
      initialValue: 21,
      validation: (rule) => rule.required().integer().min(1).max(90),
    }),
    defineField({
      name: "openingHours",
      title: "Program săptămânal",
      type: "array",
      group: "hours",
      of: [{ type: "openingHoursDay" }],
      validation: (rule) => rule.required().length(7).error("Completează toate cele 7 zile."),
    }),
    defineField({
      name: "isDemo",
      title: "Site demonstrativ",
      type: "boolean",
      group: "business",
      description: "Afișează în subsol că datele sunt fictive.",
      initialValue: false,
    }),
    defineField({
      name: "legal",
      title: "Informații legale",
      type: "legalInfo",
      group: "legal",
    }),
    defineField({ name: "theme", title: "Temă vizuală", type: "theme", group: "theme", validation: (rule) => rule.required() }),
    defineField({ name: "seoTitle", title: "Titlu SEO", type: "string", group: "seo", validation: (rule) => rule.max(70) }),
    defineField({ name: "seoDescription", title: "Descriere SEO", type: "text", rows: 3, group: "seo", validation: (rule) => rule.max(170) }),
  ],
  preview: { select: { title: "businessName", subtitle: "tagline" } },
});

export const homePage = defineType({
  name: "homePage",
  title: "Pagina principală",
  type: "document",
  fields: [
    defineField({ name: "heroHeading", title: "Titlu principal", type: "string", validation: (rule) => rule.required().max(60) }),
    defineField({ name: "heroSubheading", title: "Text sub titlu", type: "text", rows: 2, validation: (rule) => rule.required().max(160) }),
    defineField({ name: "heroImage", title: "Fotografie principală", type: "imageWithAlt", validation: (rule) => rule.required() }),
    defineField({ name: "primaryCtaLabel", title: "Buton principal", type: "string", initialValue: "Programează online", validation: (rule) => rule.required() }),
    defineField({ name: "callCtaLabel", title: "Buton apel", type: "string", initialValue: "Sună acum", validation: (rule) => rule.required() }),
    defineField({ name: "servicesHeading", title: "Titlu lucrări rapide", type: "string", validation: (rule) => rule.required() }),
    defineField({ name: "servicesIntro", title: "Text lucrări rapide", type: "text", rows: 2 }),
    defineField({ name: "otherServicesHeading", title: "Titlu alte servicii", type: "string", validation: (rule) => rule.required() }),
    defineField({ name: "bookingHeading", title: "Titlu programare", type: "string", validation: (rule) => rule.required() }),
    defineField({ name: "bookingIntro", title: "Text programare", type: "text", rows: 2 }),
    defineField({
      name: "reviewsHeading",
      title: "Titlu recenzii Google Maps",
      type: "string",
      initialValue: "Ce spun șoferii pe Google Maps",
    }),
    defineField({
      name: "reviewsRating",
      title: "Notă medie Google Maps",
      type: "number",
      initialValue: 4.9,
      validation: (rule) => rule.min(1).max(5),
    }),
    defineField({
      name: "reviewsCount",
      title: "Număr total recenzii Google Maps",
      type: "number",
      initialValue: 184,
      validation: (rule) => rule.integer().min(0),
    }),
    defineField({
      name: "googleReviewsUrl",
      title: "Link profil Google Maps (opțional)",
      type: "url",
    }),
    defineField({ name: "reviews", title: "Recenzii Google Maps", type: "array", of: [{ type: "reviewItem" }] }),
    defineField({ name: "locationHeading", title: "Titlu program și locație", type: "string", validation: (rule) => rule.required() }),
    defineField({ name: "faqHeading", title: "Titlu întrebări", type: "string", validation: (rule) => rule.required() }),
    defineField({ name: "faqs", title: "Întrebări frecvente", type: "array", of: [{ type: "faqItem" }] }),
  ],
  preview: { prepare: () => ({ title: "Pagina principală" }) },
});

export const service = defineType({
  name: "service",
  title: "Serviciu",
  type: "document",
  fields: [
    defineField({ name: "title", title: "Nume serviciu", type: "string", validation: (rule) => rule.required() }),
    defineField({
      name: "slug",
      title: "Slug",
      type: "slug",
      options: { source: "title", maxLength: 64 },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "category",
      title: "Categorie",
      type: "string",
      options: { list: [...SERVICE_CATEGORIES], layout: "radio" },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "icon",
      title: "Pictogramă",
      type: "string",
      options: { list: [...SERVICE_ICONS] },
      validation: (rule) => rule.required(),
    }),
    defineField({ name: "description", title: "Descriere scurtă", type: "text", rows: 2, validation: (rule) => rule.required().max(160) }),
    defineField({
      name: "durationMinutes",
      title: "Durată orientativă (minute)",
      type: "number",
      validation: (rule) => rule.required().integer().min(10).max(480),
    }),
    defineField({
      name: "priceFrom",
      title: "Preț de la (lei)",
      type: "number",
      description: "Lasă gol dacă prețul se stabilește doar după constatare.",
      validation: (rule) => rule.min(0),
    }),
    defineField({ name: "priceNote", title: "Notă preț", type: "string", description: "Ex. „manoperă, per punte”." }),
    defineField({
      name: "bookingMode",
      title: "Tip programare",
      type: "string",
      options: { list: [...BOOKING_MODES], layout: "radio" },
      initialValue: "slot",
      validation: (rule) => rule.required(),
    }),
    defineField({ name: "featured", title: "Afișat în lucrările rapide", type: "boolean", initialValue: false }),
    defineField({ name: "order", title: "Ordine", type: "number", initialValue: 10 }),
    defineField({ name: "active", title: "Activ", type: "boolean", initialValue: true }),
  ],
  orderings: [{ title: "Ordine", name: "orderAsc", by: [{ field: "order", direction: "asc" }] }],
  preview: {
    select: { title: "title", duration: "durationMinutes", price: "priceFrom", active: "active" },
    prepare: ({ title, duration, price, active }) => ({
      title: active === false ? `${title} (inactiv)` : title,
      subtitle: `${duration ?? "?"} min${typeof price === "number" ? ` · de la ${price} lei` : ""}`,
    }),
  },
});

/**
 * Bookings are created server-side with IDs prefixed `booking.` so they are
 * never readable through the public (unauthenticated) Sanity API.
 */
export const booking = defineType({
  name: "booking",
  title: "Programare",
  type: "document",
  fields: [
    defineField({ name: "code", title: "Cod programare", type: "string", readOnly: true }),
    defineField({ name: "verificationToken", title: "Token verificare QR", type: "string", readOnly: true, hidden: true }),
    defineField({
      name: "status",
      title: "Stare",
      type: "string",
      options: { list: [...BOOKING_STATUSES], layout: "radio" },
      initialValue: "new",
    }),
    defineField({ name: "kind", title: "Tip", type: "string", options: { list: [...BOOKING_MODES] }, readOnly: true }),
    defineField({ name: "serviceId", title: "ID serviciu", type: "string", readOnly: true, hidden: true }),
    defineField({ name: "serviceTitle", title: "Serviciu", type: "string", readOnly: true }),
    defineField({ name: "date", title: "Data", type: "date", readOnly: true }),
    defineField({ name: "startTime", title: "Ora", type: "string", readOnly: true }),
    defineField({ name: "durationMinutes", title: "Durată (minute)", type: "number", readOnly: true }),
    defineField({ name: "customerName", title: "Nume client", type: "string", readOnly: true }),
    defineField({ name: "phone", title: "Telefon", type: "string", readOnly: true }),
    defineField({ name: "plate", title: "Număr înmatriculare", type: "string", readOnly: true }),
    defineField({ name: "plateNormalized", title: "Număr normalizat", type: "string", readOnly: true, hidden: true }),
    defineField({ name: "clientIpHash", title: "Hash IP client", type: "string", readOnly: true, hidden: true }),
    defineField({ name: "notes", title: "Observații client", type: "text", readOnly: true }),
    defineField({ name: "createdAt", title: "Creată la", type: "datetime", readOnly: true }),
  ],
  orderings: [{ title: "Dată", name: "dateDesc", by: [{ field: "date", direction: "desc" }, { field: "startTime", direction: "asc" }] }],
  preview: {
    select: { name: "customerName", service: "serviceTitle", date: "date", time: "startTime", plate: "plate", kind: "kind" },
    prepare: ({ name, service, date, time, plate, kind }) => ({
      title: `${name ?? "Client"} · ${plate ?? ""}`,
      subtitle: kind === "quote" ? `Cerere ofertă · ${service ?? ""}` : `${date ?? ""} ${time ?? ""} · ${service ?? ""}`,
    }),
  },
});
