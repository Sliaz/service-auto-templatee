import "server-only";
import crypto from "node:crypto";
import { createClient, type SanityClient } from "next-sanity";
import { apiVersion, dataset, isSanityConfigured, projectId } from "@/sanity/env";
import { normalizePlateKey } from "./anti-abuse";
import type {
  BookingAbuseCounts,
  BookingAbuseQuery,
  BookingRecord,
  BookingRepository,
  CreateBookingInput,
} from "./types";

/**
 * In-memory fallback adapter used when Sanity write credentials are not set yet.
 * Persisted on `globalThis` across Next.js dev HMR reloads.
 */
const globalForMemoryBookings = globalThis as unknown as {
  __serviceAutoMemoryBookings?: BookingRecord[];
};

function getMemoryStore(): BookingRecord[] {
  if (!globalForMemoryBookings.__serviceAutoMemoryBookings) {
    globalForMemoryBookings.__serviceAutoMemoryBookings = [];
  }
  return globalForMemoryBookings.__serviceAutoMemoryBookings;
}

class MemoryBookingRepository implements BookingRepository {
  readonly driver = "memory" as const;

  async listByDate(date: string): Promise<BookingRecord[]> {
    return getMemoryStore().filter((item) => item.date === date && item.status !== "cancelled");
  }

  async findByToken(token: string): Promise<BookingRecord | null> {
    return getMemoryStore().find((item) => item.verificationToken === token) ?? null;
  }

  async getAbuseCounts(query: BookingAbuseQuery): Promise<BookingAbuseCounts> {
    const items = getMemoryStore();
    let activeByPhone = 0;
    let activeByPlate = 0;
    let recentByIp = 0;

    for (const item of items) {
      if (item.status === "cancelled") continue;

      const isActiveUpcoming =
        (item.status === "new" || item.status === "confirmed") &&
        ((item.date !== null && item.date >= query.today) ||
          (item.date === null && item.createdAt >= query.sinceIso));

      if (isActiveUpcoming) {
        if (item.phone === query.phone) {
          activeByPhone += 1;
        }
        const itemPlateKey = item.plateNormalized || normalizePlateKey(item.plate);
        if (itemPlateKey === query.plateNormalized) {
          activeByPlate += 1;
        }
      }

      if (
        query.clientIpHash &&
        item.clientIpHash === query.clientIpHash &&
        item.createdAt >= query.sinceIso
      ) {
        recentByIp += 1;
      }
    }

    return { activeByPhone, activeByPlate, recentByIp };
  }

  async create(input: CreateBookingInput): Promise<BookingRecord> {
    const record: BookingRecord = {
      id: `mem-${crypto.randomUUID()}`,
      status: "new",
      createdAt: new Date().toISOString(),
      ...input,
    };
    getMemoryStore().push(record);
    return record;
  }
}

/**
 * Sanity adapter for demo & lightweight deployments.
 * Uses `booking.<uuid>` document IDs so records stay private (not publicly readable
 * through unauthenticated Sanity queries).
 */
class SanityBookingRepository implements BookingRepository {
  readonly driver = "sanity" as const;
  private readonly client: SanityClient;

  constructor(token: string) {
    this.client = createClient({
      projectId,
      dataset,
      apiVersion,
      token,
      useCdn: false,
      perspective: "raw",
    });
  }

  async listByDate(date: string): Promise<BookingRecord[]> {
    const rows = await this.client.fetch<BookingRecord[]>(
      `*[_type == "booking" && date == $date && status != "cancelled"]{
        "id": _id,
        code,
        status,
        kind,
        serviceId,
        serviceTitle,
        date,
        startTime,
        durationMinutes,
        customerName,
        phone,
        plate,
        notes,
        createdAt
      }`,
      { date },
    );
    return Array.isArray(rows) ? rows : [];
  }

  async findByToken(verificationToken: string): Promise<BookingRecord | null> {
    const row = await this.client.fetch<BookingRecord | null>(
      `*[_type == "booking" && verificationToken == $verificationToken][0]{
        "id": _id,
        code,
        verificationToken,
        status,
        kind,
        serviceId,
        serviceTitle,
        date,
        startTime,
        durationMinutes,
        customerName,
        phone,
        plate,
        notes,
        createdAt
      }`,
      { verificationToken },
    );
    return row ?? null;
  }

  async getAbuseCounts(query: BookingAbuseQuery): Promise<BookingAbuseCounts> {
    const result = await this.client.fetch<Partial<BookingAbuseCounts> | null>(
      `{
        "activeByPhone": count(*[
          _type == "booking" &&
          phone == $phone &&
          status in ["new", "confirmed"] &&
          ((defined(date) && date >= $today) || (!defined(date) && createdAt >= $sinceIso))
        ]),
        "activeByPlate": count(*[
          _type == "booking" &&
          (plateNormalized == $plateNormalized || plate == $plateNormalized) &&
          status in ["new", "confirmed"] &&
          ((defined(date) && date >= $today) || (!defined(date) && createdAt >= $sinceIso))
        ]),
        "recentByIp": select(
          $hasIpHash => count(*[
            _type == "booking" &&
            clientIpHash == $clientIpHash &&
            status != "cancelled" &&
            createdAt >= $sinceIso
          ]),
          0
        )
      }`,
      {
        phone: query.phone,
        plateNormalized: query.plateNormalized,
        today: query.today,
        sinceIso: query.sinceIso,
        hasIpHash: Boolean(query.clientIpHash),
        clientIpHash: query.clientIpHash ?? "",
      },
    );

    return {
      activeByPhone: result?.activeByPhone ?? 0,
      activeByPlate: result?.activeByPlate ?? 0,
      recentByIp: result?.recentByIp ?? 0,
    };
  }

  async create(input: CreateBookingInput): Promise<BookingRecord> {
    const id = `booking.${crypto.randomUUID()}`;
    const createdAt = new Date().toISOString();

    await this.client.create({
      _id: id,
      _type: "booking",
      status: "new",
      createdAt,
      ...input,
    });

    return {
      id,
      status: "new",
      createdAt,
      ...input,
    };
  }
}

export function getBookingRepository(): BookingRepository {
  const writeToken = process.env.SANITY_API_WRITE_TOKEN;
  if (isSanityConfigured && writeToken) {
    return new SanityBookingRepository(writeToken);
  }
  return new MemoryBookingRepository();
}
