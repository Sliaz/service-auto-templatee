import { NextResponse } from "next/server";
import {
  hashClientIp,
  MAX_ACTIVE_BOOKINGS_PER_PHONE,
  MAX_ACTIVE_BOOKINGS_PER_PLATE,
  MAX_BOOKINGS_PER_IP_24H,
  normalizePlateKey,
} from "@/lib/booking/anti-abuse";
import { generateBookingCode, generateVerificationToken } from "@/lib/booking/code";
import { computeAvailableSlots, getBucharestNow } from "@/lib/booking/hours";
import { checkBookingRateLimit } from "@/lib/booking/rate-limit";
import { getBookingRepository } from "@/lib/booking/repository";
import { sanitizeUserText } from "@/lib/booking/sanitize";
import { verifyTurnstileToken } from "@/lib/booking/turnstile";
import { bookingSubmissionSchema } from "@/lib/validation/booking";
import { getSiteContent } from "@/sanity/lib/fetch";

function getClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0]?.trim() || "unknown";
  }
  return request.headers.get("x-real-ip") ?? "unknown";
}

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const limit = checkBookingRateLimit(ip);
  if (!limit.allowed) {
    return NextResponse.json(
      {
        error: "Ai trimis prea multe cereri într-un timp scurt. Încearcă din nou peste câteva minute sau sună-ne.",
      },
      {
        status: 429,
        headers: { "Retry-After": String(limit.retryAfterSeconds) },
      },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Datele trimise nu au putut fi citite." }, { status: 400 });
  }

  const parsed = bookingSubmissionSchema.safeParse(body);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? "form");
      if (!fieldErrors[key]) {
        fieldErrors[key] = issue.message;
      }
    }
    return NextResponse.json(
      { error: "Verifică datele introduse și încearcă din nou.", fieldErrors },
      { status: 400 },
    );
  }

  const data = parsed.data;

  const turnstile = await verifyTurnstileToken(data.turnstileToken, ip);
  if (!turnstile.ok) {
    return NextResponse.json(
      { error: turnstile.error ?? "Verificarea anti-spam a eșuat. Încearcă din nou." },
      { status: 400 },
    );
  }

  const content = await getSiteContent();
  const normalizedServiceId = data.serviceId.replace(/^demo-/, "service-");
  const service = content.services.find(
    (item) =>
      item.id === data.serviceId ||
      item.id === normalizedServiceId ||
      item.slug === data.serviceId,
  );

  if (!service) {
    return NextResponse.json({ error: "Serviciul ales nu mai este disponibil." }, { status: 404 });
  }

  const repository = getBookingRepository();
  const sanitizedPlate = sanitizeUserText(data.plate, 16);
  const plateNormalized = normalizePlateKey(sanitizedPlate);
  const clientIpHash = hashClientIp(ip);
  const { date: today } = getBucharestNow();
  const sinceIso = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();

  const abuse = await repository.getAbuseCounts({
    phone: data.phone,
    plateNormalized,
    clientIpHash,
    today,
    sinceIso,
  });

  if (abuse.recentByIp >= MAX_BOOKINGS_PER_IP_24H) {
    return NextResponse.json(
      {
        error:
          "Ai atins limita de programări online pentru astăzi. Dacă ai nevoie de încă o programare, te rugăm să ne suni direct.",
        code: "IP_DAILY_LIMIT",
      },
      { status: 429 },
    );
  }

  if (abuse.activeByPhone >= MAX_ACTIVE_BOOKINGS_PER_PHONE) {
    return NextResponse.json(
      {
        error:
          "Există deja 2 programări active pe acest număr de telefon. Pentru modificări sau o programare suplimentară, te rugăm să ne suni.",
        code: "PHONE_ACTIVE_LIMIT",
        fieldErrors: {
          phone: "Ai atins limita de 2 programări active pe acest număr.",
        },
      },
      { status: 429 },
    );
  }

  if (abuse.activeByPlate >= MAX_ACTIVE_BOOKINGS_PER_PLATE) {
    return NextResponse.json(
      {
        error:
          "Există deja 2 programări active pentru acest număr de înmatriculare. Pentru modificări, te rugăm să ne suni.",
        code: "PLATE_ACTIVE_LIMIT",
        fieldErrors: {
          plate: "Există deja 2 programări active pentru această mașină.",
        },
      },
      { status: 429 },
    );
  }

  if (service.bookingMode === "slot") {
    if (!data.date || !data.startTime) {
      return NextResponse.json({ error: "Alege ziua și ora pentru programare." }, { status: 400 });
    }

    const existing = await repository.listByDate(data.date);
    const slots = computeAvailableSlots({
      date: data.date,
      openingHours: content.settings.openingHours,
      bays: content.settings.bays,
      slotStepMinutes: content.settings.slotStepMinutes,
      durationMinutes: service.durationMinutes,
      existingBookings: existing,
    });

    const selectedSlot = slots.find((slot) => slot.time === data.startTime);
    if (!selectedSlot || !selectedSlot.available) {
      return NextResponse.json(
        {
          error: "Intervalul ales a fost ocupat între timp. Alege altă oră disponibilă.",
          code: "SLOT_UNAVAILABLE",
        },
        { status: 409 },
      );
    }
  }

  const bookingCode = generateBookingCode();
  const verificationToken = generateVerificationToken();
  const created = await repository.create({
    code: bookingCode,
    verificationToken,
    kind: service.bookingMode,
    serviceId: service.id,
    serviceTitle: service.title,
    date: service.bookingMode === "slot" ? data.date : null,
    startTime: service.bookingMode === "slot" ? data.startTime : null,
    durationMinutes: service.durationMinutes,
    customerName: sanitizeUserText(data.customerName, 80),
    phone: data.phone,
    plate: sanitizedPlate,
    plateNormalized,
    clientIpHash,
    notes: sanitizeUserText(data.notes ?? "", 500),
  });

  // Public confirmation payload: never expose internal IDs, admin URLs, or storage driver details.
  return NextResponse.json(
    {
      ok: true,
      booking: {
        code: created.code,
        verificationToken,
        kind: created.kind,
        serviceTitle: created.serviceTitle,
        date: created.date,
        startTime: created.startTime,
        durationMinutes: created.durationMinutes,
        plate: created.plate,
        customerName: created.customerName,
      },
    },
    { status: 201 },
  );
}
