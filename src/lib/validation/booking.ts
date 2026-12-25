import { z } from "zod";
import { formatLicensePlate, isValidLicensePlate } from "./plate";
import { phoneSchema } from "./phone";

const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;
const TIME_REGEX = /^([01]\d|2[0-3]):[0-5]\d$/;

export const bookingSubmissionSchema = z
  .object({
    serviceId: z.string().trim().min(1, "Alege un serviciu."),
    bookingMode: z.enum(["slot", "quote"]),
    date: z.string().trim().optional().default(""),
    startTime: z.string().trim().optional().default(""),
    customerName: z
      .string()
      .trim()
      .min(2, "Introdu numele tău (minim 2 caractere).")
      .max(80, "Numele este prea lung."),
    phone: phoneSchema,
    isForeignPlate: z.boolean().optional().default(false),
    plate: z
      .string()
      .trim()
      .min(5, "Introdu numărul complet de înmatriculare (ex. B 123 ABC).")
      .max(14, "Numărul de înmatriculare este prea lung."),
    notes: z
      .string()
      .trim()
      .max(500, "Observațiile pot avea cel mult 500 de caractere.")
      .optional()
      .default(""),
    // Honeypot field: real users never fill it.
    website: z.string().max(0, "Cerere invalidă.").optional().default(""),
    // Optional Cloudflare Turnstile token (verified server-side when TURNSTILE_SECRET_KEY is configured).
    turnstileToken: z.string().trim().max(2048).optional().default(""),
  })
  .superRefine((data, ctx) => {
    if (data.bookingMode === "slot") {
      if (!DATE_REGEX.test(data.date)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["date"],
          message: "Alege o zi pentru programare.",
        });
      }
      if (!TIME_REGEX.test(data.startTime)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["startTime"],
          message: "Alege o oră disponibilă.",
        });
      }
    }

    if (!isValidLicensePlate(data.plate, data.isForeignPlate)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["plate"],
        message: data.isForeignPlate
          ? "Introdu un număr străin valid (5–12 litere și cifre)."
          : "Format invalid. Exemplu corect: B 123 ABC, IF 01 XYZ sau B 012345.",
      });
    }
  })
  .transform((data) => ({
    ...data,
    plate: formatLicensePlate(data.plate, data.isForeignPlate).trim(),
  }));

export type BookingSubmissionInput = z.input<typeof bookingSubmissionSchema>;
export type BookingSubmission = z.output<typeof bookingSubmissionSchema>;
