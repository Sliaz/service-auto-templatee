import crypto from "node:crypto";

const ALPHABET = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";

/**
 * Generates an opaque, non-guessable public booking reference (e.g. `FC-7K3M9Q`)
 * suitable for shop check-in and future QR codes. Never encodes `/studio` or `/admin`.
 */
export function generateBookingCode(prefix = "FC"): string {
  const bytes = crypto.randomBytes(6);
  let suffix = "";
  for (let i = 0; i < bytes.length; i += 1) {
    suffix += ALPHABET[bytes[i] % ALPHABET.length];
  }
  return `${prefix}-${suffix}`;
}

/**
 * Generates an opaque, URL-safe, non-guessable token (~144 bits of entropy)
 * used for public QR verification links (`/rezervare/[token]`) and PDF downloads.
 */
export function generateVerificationToken(): string {
  return crypto.randomBytes(18).toString("base64url");
}

const VERIFICATION_TOKEN_PATTERN = /^[A-Za-z0-9_-]{16,64}$/;

export function isValidVerificationToken(token: string): boolean {
  return VERIFICATION_TOKEN_PATTERN.test(token);
}
