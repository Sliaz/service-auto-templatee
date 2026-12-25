import "server-only";
import crypto from "node:crypto";

export const MAX_ACTIVE_BOOKINGS_PER_PHONE = 2;
export const MAX_ACTIVE_BOOKINGS_PER_PLATE = 2;
export const MAX_BOOKINGS_PER_IP_24H = 2;

export function normalizePlateKey(plate: string): string {
  return plate.replace(/[^a-zA-Z0-9]/g, "").toUpperCase();
}

/**
 * One-way salted SHA-256 hash of the caller's IP address for persistent 24h
 * rate limiting without storing raw IP addresses in the database.
 */
export function hashClientIp(ip: string): string | null {
  const cleaned = ip.trim();
  if (!cleaned || cleaned === "unknown") return null;

  const salt =
    process.env.BOOKING_IP_HASH_SALT ||
    process.env.SANITY_REVALIDATE_SECRET ||
    "service-auto-booking-ip-v1";

  return crypto
    .createHash("sha256")
    .update(`${salt}:${cleaned}`)
    .digest("hex")
    .slice(0, 32);
}
