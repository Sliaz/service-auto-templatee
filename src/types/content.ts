import { z } from "zod";

const hex = z.string().regex(/^#[0-9a-fA-F]{6}$/);
const time = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/);

export const weekdaySchema = z.enum(["mon", "tue", "wed", "thu", "fri", "sat", "sun"]);
export type Weekday = z.infer<typeof weekdaySchema>;

export const openingHoursDaySchema = z.object({
  day: weekdaySchema,
  closed: z.boolean().nullish().transform((v) => v ?? false),
  open: time.nullish(),
  close: time.nullish(),
});
export type OpeningHoursDay = z.infer<typeof openingHoursDaySchema>;

export const themeSchema = z.object({
  canvas: hex,
  surface: hex,
  ink: hex,
  inkMuted: hex,
  line: hex,
  brand: hex,
  brandForeground: hex,
  inverse: hex,
  inverseInk: hex,
});
export type Theme = z.infer<typeof themeSchema>;

export const siteImageSchema = z.object({
  url: z.string().min(1),
  alt: z.string(),
  width: z.number().positive(),
  height: z.number().positive(),
});
export type SiteImage = z.infer<typeof siteImageSchema>;

export const addressSchema = z.object({
  street: z.string(),
  area: z.string().nullish(),
  city: z.string(),
  postalCode: z.string().nullish(),
  lat: z.number(),
  lng: z.number(),
  googleMapsUrl: z.string().url().nullish(),
});
export type Address = z.infer<typeof addressSchema>;

export const legalInfoSchema = z.object({
  legalName: z.string().nullish(),
  cui: z.string().nullish(),
  regCom: z.string().nullish(),
  headquarters: z.string().nullish(),
  dpoEmail: z.string().nullish(),
  anpcUrl: z.string().url().nullish(),
  salUrl: z.string().url().nullish(),
  solUrl: z.string().url().nullish(),
});
export type LegalInfo = z.infer<typeof legalInfoSchema>;

export const siteSettingsSchema = z.object({
  businessName: z.string().min(1),
  tagline: z.string().nullish(),
  logo: siteImageSchema.nullish(),
  phone: z.string().regex(/^\+\d{8,15}$/),
  whatsapp: z.string().regex(/^\+\d{8,15}$/).nullish(),
  email: z.string().nullish(),
  address: addressSchema,
  bays: z.number().int().min(1),
  slotStepMinutes: z.number().int().min(5),
  bookingDaysAhead: z.number().int().min(1),
  openingHours: z.array(openingHoursDaySchema).length(7),
  isDemo: z.boolean().nullish().transform((v) => v ?? false),
  legal: legalInfoSchema.nullish(),
  theme: themeSchema,
  seoTitle: z.string().nullish(),
  seoDescription: z.string().nullish(),
});
export type SiteSettings = z.infer<typeof siteSettingsSchema>;

export const serviceCategorySchema = z.enum(["rapid", "anvelope", "mecanica", "inspectie"]);
export const serviceIconSchema = z.enum([
  "oil",
  "filter",
  "brake",
  "diagnostic",
  "tire",
  "storage",
  "balance",
  "alignment",
  "inspection",
  "wrench",
]);
export type ServiceIconName = z.infer<typeof serviceIconSchema>;

export const bookingModeSchema = z.enum(["slot", "quote"]);
export type BookingMode = z.infer<typeof bookingModeSchema>;

export const serviceSchema = z.object({
  id: z.string(),
  title: z.string(),
  slug: z.string(),
  category: serviceCategorySchema,
  icon: serviceIconSchema,
  description: z.string(),
  durationMinutes: z.number().int().positive(),
  priceFrom: z.number().nonnegative().nullish(),
  priceNote: z.string().nullish(),
  bookingMode: bookingModeSchema,
  featured: z.boolean().nullish().transform((v) => v ?? false),
});
export type Service = z.infer<typeof serviceSchema>;

export const faqSchema = z.object({
  question: z.string(),
  answer: z.string(),
});
export type Faq = z.infer<typeof faqSchema>;

export const reviewSchema = z.object({
  authorName: z.string(),
  rating: z.number().int().min(1).max(5).default(5),
  relativeTime: z.string(),
  serviceTag: z.string().nullish(),
  text: z.string(),
});
export type Review = z.infer<typeof reviewSchema>;

export const homePageSchema = z.object({
  heroHeading: z.string(),
  heroSubheading: z.string(),
  heroImage: siteImageSchema,
  primaryCtaLabel: z.string(),
  callCtaLabel: z.string(),
  servicesHeading: z.string(),
  servicesIntro: z.string().nullish(),
  otherServicesHeading: z.string(),
  bookingHeading: z.string(),
  bookingIntro: z.string().nullish(),
  reviewsHeading: z
    .string()
    .nullish()
    .transform((v) => v ?? "Ce spun șoferii pe Google Maps"),
  reviewsRating: z
    .number()
    .min(1)
    .max(5)
    .nullish()
    .transform((v) => v ?? 4.9),
  reviewsCount: z
    .number()
    .int()
    .min(0)
    .nullish()
    .transform((v) => v ?? 0),
  googleReviewsUrl: z.string().nullish(),
  reviews: z
    .array(reviewSchema)
    .nullish()
    .transform((v) => v ?? []),
  locationHeading: z.string(),
  faqHeading: z.string(),
  faqs: z.array(faqSchema).nullish().transform((v) => v ?? []),
});
export type HomePage = z.infer<typeof homePageSchema>;

export const siteContentSchema = z.object({
  settings: siteSettingsSchema,
  home: homePageSchema,
  services: z.array(serviceSchema),
});
export type SiteContent = z.infer<typeof siteContentSchema>;
