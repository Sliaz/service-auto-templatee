import { NextResponse } from "next/server";
import { z } from "zod";
import { computeAvailableSlots } from "@/lib/booking/hours";
import { getBookingRepository } from "@/lib/booking/repository";
import { getSiteContent } from "@/sanity/lib/fetch";

const querySchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Dată invalidă."),
  serviceId: z.string().min(1, "Serviciu invalid."),
});

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const parsed = querySchema.safeParse({
    date: searchParams.get("date") ?? "",
    serviceId: searchParams.get("serviceId") ?? "",
  });

  if (!parsed.success) {
    return NextResponse.json(
      { error: "Parametri invalizi pentru verificarea disponibilității." },
      { status: 400 },
    );
  }

  const content = await getSiteContent();
  const normalizedServiceId = parsed.data.serviceId.replace(/^demo-/, "service-");
  const service = content.services.find(
    (item) =>
      item.id === parsed.data.serviceId ||
      item.id === normalizedServiceId ||
      item.slug === parsed.data.serviceId,
  );

  if (!service) {
    return NextResponse.json({ error: "Serviciul selectat nu există." }, { status: 404 });
  }

  if (service.bookingMode === "quote") {
    return NextResponse.json({
      date: parsed.data.date,
      serviceId: service.id,
      bookingMode: "quote",
      slots: [],
    });
  }

  const repository = getBookingRepository();
  const existingBookings = await repository.listByDate(parsed.data.date);
  const slots = computeAvailableSlots({
    date: parsed.data.date,
    openingHours: content.settings.openingHours,
    bays: content.settings.bays,
    slotStepMinutes: content.settings.slotStepMinutes,
    durationMinutes: service.durationMinutes,
    existingBookings,
  });

  return NextResponse.json(
    {
      date: parsed.data.date,
      serviceId: service.id,
      durationMinutes: service.durationMinutes,
      bays: content.settings.bays,
      slots,
    },
    {
      headers: {
        "Cache-Control": "no-store",
      },
    },
  );
}
