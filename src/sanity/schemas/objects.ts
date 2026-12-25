import { defineField, defineType } from "sanity";
import { contrastRatio, isHexColor } from "@/lib/color/contrast";

export const WEEKDAYS = [
  { title: "Luni", value: "mon" },
  { title: "Marți", value: "tue" },
  { title: "Miercuri", value: "wed" },
  { title: "Joi", value: "thu" },
  { title: "Vineri", value: "fri" },
  { title: "Sâmbătă", value: "sat" },
  { title: "Duminică", value: "sun" },
] as const;

const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;

export const openingHoursDay = defineType({
  name: "openingHoursDay",
  title: "Program zi",
  type: "object",
  fields: [
    defineField({
      name: "day",
      title: "Zi",
      type: "string",
      options: { list: [...WEEKDAYS], layout: "dropdown" },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "closed",
      title: "Închis",
      type: "boolean",
      initialValue: false,
    }),
    defineField({
      name: "open",
      title: "Deschide (HH:MM)",
      type: "string",
      hidden: ({ parent }) => Boolean((parent as { closed?: boolean } | undefined)?.closed),
      validation: (rule) =>
        rule.custom((value, context) => {
          const parent = context.parent as { closed?: boolean } | undefined;
          if (parent?.closed) return true;
          if (!value) return "Obligatoriu";
          return TIME_PATTERN.test(value) ? true : "Format HH:MM, ex. 08:00";
        }),
    }),
    defineField({
      name: "close",
      title: "Închide (HH:MM)",
      type: "string",
      hidden: ({ parent }) => Boolean((parent as { closed?: boolean } | undefined)?.closed),
      validation: (rule) =>
        rule.custom((value, context) => {
          const parent = context.parent as { closed?: boolean } | undefined;
          if (parent?.closed) return true;
          if (!value) return "Obligatoriu";
          return TIME_PATTERN.test(value) ? true : "Format HH:MM, ex. 19:00";
        }),
    }),
  ],
  preview: {
    select: { day: "day", open: "open", close: "close", closed: "closed" },
    prepare: ({ day, open, close, closed }) => ({
      title: WEEKDAYS.find((d) => d.value === day)?.title ?? "Zi",
      subtitle: closed ? "Închis" : `${open ?? "?"}–${close ?? "?"}`,
    }),
  },
});

export const address = defineType({
  name: "address",
  title: "Adresă",
  type: "object",
  fields: [
    defineField({ name: "street", title: "Stradă și număr", type: "string", validation: (rule) => rule.required() }),
    defineField({ name: "area", title: "Sector / cartier", type: "string" }),
    defineField({ name: "city", title: "Oraș", type: "string", initialValue: "București", validation: (rule) => rule.required() }),
    defineField({ name: "postalCode", title: "Cod poștal", type: "string" }),
    defineField({ name: "lat", title: "Latitudine", type: "number", validation: (rule) => rule.required().min(-90).max(90) }),
    defineField({ name: "lng", title: "Longitudine", type: "number", validation: (rule) => rule.required().min(-180).max(180) }),
    defineField({
      name: "googleMapsUrl",
      title: "Link Google Maps locație (opțional)",
      type: "url",
      description: "Linkul direct către pagina locației pe Google Maps (ex. https://maps.app.goo.gl/...).",
    }),
  ],
});

const hexField = (name: string, title: string, description: string) =>
  defineField({
    name,
    title,
    description,
    type: "string",
    validation: (rule) =>
      rule.required().custom((value) =>
        typeof value === "string" && isHexColor(value) ? true : "Culoare hex, ex. #15181C",
      ),
  });

export const theme = defineType({
  name: "theme",
  title: "Temă vizuală",
  type: "object",
  fields: [
    hexField("canvas", "Fundal pagină", "Fundalul general al site-ului."),
    hexField("surface", "Suprafață", "Fundalul zonelor ridicate (formular, liste)."),
    hexField("ink", "Text principal", "Trebuie să aibă contrast mare față de fundal."),
    hexField("inkMuted", "Text secundar", "Pentru descrieri și detalii."),
    hexField("line", "Linii despărțitoare", "Linii subțiri între rânduri."),
    hexField("brand", "Culoare de brand", "Folosită pentru butonul principal și starea „Deschis”."),
    hexField("brandForeground", "Text pe culoarea de brand", "Textul de pe butonul principal."),
    hexField("inverse", "Fundal închis", "Antet foto, subsol, bara mobilă."),
    hexField("inverseInk", "Text pe fundal închis", "Text pe zonele închise."),
  ],
  validation: (rule) =>
    rule.custom((value) => {
      const t = value as Record<string, string | undefined> | undefined;
      if (!t) return true;
      const pairs: Array<[string | undefined, string | undefined, string]> = [
        [t.ink, t.canvas, "Text principal / Fundal pagină"],
        [t.inkMuted, t.surface, "Text secundar / Suprafață"],
        [t.brandForeground, t.brand, "Text pe brand / Brand"],
        [t.inverseInk, t.inverse, "Text pe fundal închis / Fundal închis"],
      ];
      for (const [fg, bg, label] of pairs) {
        if (fg && bg && isHexColor(fg) && isHexColor(bg) && contrastRatio(fg, bg) < 4.5) {
          return `Contrast prea mic (${contrastRatio(fg, bg).toFixed(2)}:1, minim 4.5:1) pentru ${label}.`;
        }
      }
      return true;
    }),
});

export const imageWithAlt = defineType({
  name: "imageWithAlt",
  title: "Imagine",
  type: "image",
  options: { hotspot: true },
  fields: [
    defineField({
      name: "alt",
      title: "Text alternativ",
      description: "Descrie imaginea pentru cititoare de ecran și Google.",
      type: "string",
      validation: (rule) => rule.required(),
    }),
  ],
});

export const faqItem = defineType({
  name: "faqItem",
  title: "Întrebare",
  type: "object",
  fields: [
    defineField({ name: "question", title: "Întrebare", type: "string", validation: (rule) => rule.required() }),
    defineField({ name: "answer", title: "Răspuns", type: "text", rows: 3, validation: (rule) => rule.required() }),
  ],
});

export const legalInfo = defineType({
  name: "legalInfo",
  title: "Date legale și Protecția Consumatorului",
  type: "object",
  fields: [
    defineField({
      name: "legalName",
      title: "Denumire juridică firmă",
      type: "string",
      description: "Ex. „SC Fara Cric Auto SRL”.",
    }),
    defineField({
      name: "cui",
      title: "CUI / CIF",
      type: "string",
      description: "Ex. „RO12345678”.",
    }),
    defineField({
      name: "regCom",
      title: "Nr. Registrul Comerțului",
      type: "string",
      description: "Ex. „J40/1234/2026”.",
    }),
    defineField({
      name: "headquarters",
      title: "Sediu social (opțional)",
      type: "string",
      description: "Lasă gol dacă coincide cu adresa punctului de lucru.",
    }),
    defineField({
      name: "dpoEmail",
      title: "Email GDPR / confidențialitate (opțional)",
      type: "string",
      description: "Lasă gol pentru a folosi emailul principal al firmei.",
    }),
    defineField({
      name: "anpcUrl",
      title: "Link ANPC (opțional)",
      type: "url",
      initialValue: "https://anpc.ro/",
    }),
    defineField({
      name: "salUrl",
      title: "Link ANPC – SAL (opțional)",
      type: "url",
      initialValue: "https://anpc.ro/ce-este-sal/",
    }),
    defineField({
      name: "solUrl",
      title: "Link SOL – Litigii UE (opțional)",
      type: "url",
      initialValue: "https://consumer-redress.ec.europa.eu/index_ro",
    }),
  ],
});

export const reviewItem = defineType({
  name: "reviewItem",
  title: "Recenzie Google Maps",
  type: "object",
  fields: [
    defineField({ name: "authorName", title: "Nume client", type: "string", validation: (rule) => rule.required() }),
    defineField({
      name: "rating",
      title: "Notă (1–5)",
      type: "number",
      initialValue: 5,
      validation: (rule) => rule.required().integer().min(1).max(5),
    }),
    defineField({
      name: "relativeTime",
      title: "Dată relativă",
      type: "string",
      description: "Ex. „acum 2 săptămâni”.",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "serviceTag",
      title: "Lucrare (opțional)",
      type: "string",
      description: "Ex. „Schimb ulei și filtre”.",
    }),
    defineField({
      name: "text",
      title: "Text recenzie",
      type: "text",
      rows: 3,
      validation: (rule) => rule.required().max(280),
    }),
  ],
  preview: {
    select: { title: "authorName", rating: "rating", time: "relativeTime" },
    prepare: ({ title, rating, time }) => ({
      title: title ?? "Recenzie",
      subtitle: `${rating ?? 5}★${time ? ` · ${time}` : ""}`,
    }),
  },
});
