import type { BookingMode } from "@/types/content";

export type BookingStatus = "new" | "confirmed" | "done" | "cancelled";

export interface BookingRecord {
  id: string;
  code: string;
  verificationToken?: string | null;
  status: BookingStatus;
  kind: BookingMode;
  serviceId: string;
  serviceTitle: string;
  date: string | null;
  startTime: string | null;
  durationMinutes: number;
  customerName: string;
  phone: string;
  plate: string;
  plateNormalized?: string | null;
  clientIpHash?: string | null;
  notes: string;
  createdAt: string;
}

export interface CreateBookingInput {
  code: string;
  verificationToken: string;
  kind: BookingMode;
  serviceId: string;
  serviceTitle: string;
  date: string | null;
  startTime: string | null;
  durationMinutes: number;
  customerName: string;
  phone: string;
  plate: string;
  plateNormalized: string;
  clientIpHash: string | null;
  notes: string;
}

export interface BookingAbuseQuery {
  phone: string;
  plateNormalized: string;
  clientIpHash: string | null;
  today: string;
  sinceIso: string;
}

export interface BookingAbuseCounts {
  activeByPhone: number;
  activeByPlate: number;
  recentByIp: number;
}

export interface SlotAvailability {
  time: string;
  available: boolean;
  remainingBays: number;
}

/**
 * Storage adapter interface.
 * Swap Sanity -> PostgreSQL (Neon/Supabase) by implementing this interface
 * without changing route handlers or UI components.
 */
export interface BookingRepository {
  readonly driver: "sanity" | "memory";
  listByDate(date: string): Promise<BookingRecord[]>;
  findByToken(token: string): Promise<BookingRecord | null>;
  getAbuseCounts(query: BookingAbuseQuery): Promise<BookingAbuseCounts>;
  create(input: CreateBookingInput): Promise<BookingRecord>;
}
