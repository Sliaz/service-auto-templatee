import { z } from "zod";

/**
 * Formats E.164 Romanian numbers (`+40721000412`) into readable local format
 * (`0721 000 412`) for display on buttons and contact blocks.
 */
export function formatPhoneDisplay(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  if (digits.startsWith("40") && digits.length === 11) {
    const local = `0${digits.slice(2)}`;
    return `${local.slice(0, 4)} ${local.slice(4, 7)} ${local.slice(7)}`;
  }
  if (digits.startsWith("0") && digits.length === 10) {
    return `${digits.slice(0, 4)} ${digits.slice(4, 7)} ${digits.slice(7)}`;
  }
  return phone;
}

/**
 * Gently formats Romanian mobile/landline numbers as the user types (`0721 000 412`).
 * Preserves international `+` numbers cleanly.
 */
export function formatPhoneInput(raw: string): string {
  const cleaned = raw.replace(/[^\d+\s()-]/g, "");
  if (cleaned.trimStart().startsWith("+")) {
    return cleaned.slice(0, 20);
  }
  const digits = cleaned.replace(/\D/g, "").slice(0, 10);
  if (digits.length <= 4) return digits;
  if (digits.length <= 7) return `${digits.slice(0, 4)} ${digits.slice(4)}`;
  return `${digits.slice(0, 4)} ${digits.slice(4, 7)} ${digits.slice(7)}`;
}

/**
 * Normalizes a Romanian or international phone input into E.164 (`+407...`).
 */
export function normalizePhone(raw: string): string {
  const trimmed = raw.trim();
  const hasPlus = trimmed.startsWith("+");
  const digits = trimmed.replace(/\D/g, "");

  if (digits.startsWith("0040") && digits.length === 13) {
    return `+${digits.slice(2)}`;
  }
  if (digits.startsWith("40") && digits.length === 11) {
    return `+${digits}`;
  }
  if (!hasPlus && digits.startsWith("0") && digits.length === 10) {
    return `+40${digits.slice(1)}`;
  }
  return hasPlus ? `+${digits}` : digits;
}

const RO_MOBILE_E164 = /^\+407\d{8}$/;
const RO_LANDLINE_E164 = /^\+40[23]\d{8}$/;
const INTERNATIONAL_E164 = /^\+[1-9]\d{7,14}$/;

export function isValidPhone(raw: string): boolean {
  // Reject letters or unexpected symbols outright
  if (/[^\d+\s()-]/.test(raw.trim())) {
    return false;
  }

  const normalized = normalizePhone(raw);

  // Strict Romanian validation for +40 numbers
  if (normalized.startsWith("+40")) {
    if (!RO_MOBILE_E164.test(normalized) && !RO_LANDLINE_E164.test(normalized)) {
      return false;
    }
    // Reject obvious dummy numbers like 0700000000 or 0711111111
    const subscriber = normalized.slice(4);
    if (/^(\d)\1{7}$/.test(subscriber)) {
      return false;
    }
    return true;
  }

  // Non-Romanian international numbers must explicitly include `+` and country code
  if (raw.trim().startsWith("+")) {
    return INTERNATIONAL_E164.test(normalized);
  }

  return false;
}

export const phoneSchema = z
  .string()
  .trim()
  .min(10, "Introdu un număr de telefon complet (ex. 0721 000 412).")
  .max(20, "Numărul de telefon este prea lung.")
  .refine((value) => isValidPhone(value), {
    message: "Număr de telefon invalid. Folosește formatul 07xx xxx xxx sau +40...",
  })
  .transform((value) => normalizePhone(value));
