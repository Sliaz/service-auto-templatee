import { NextResponse } from "next/server";
import { isValidVerificationToken } from "@/lib/booking/code";
import { buildBookingConfirmationPdf } from "@/lib/booking/pdf";
import { getBookingRepository } from "@/lib/booking/repository";
import { getSiteContent } from "@/sanity/lib/fetch";

function resolveOrigin(request: Request): string | undefined {
  const host = request.headers.get("x-forwarded-host") || request.headers.get("host");
  if (!host) return undefined;
  const proto = request.headers.get("x-forwarded-proto") || (host.startsWith("localhost") ? "http" : "https");
  return `${proto}://${host}`;
}

export async function GET(
  request: Request,
  context: { params: Promise<{ token: string }> },
) {
  const { token } = await context.params;

  if (!isValidVerificationToken(token)) {
    return NextResponse.json({ error: "Link invalid." }, { status: 400 });
  }

  const repository = getBookingRepository();
  const booking = await repository.findByToken(token);
  if (!booking) {
    return NextResponse.json({ error: "Programarea nu a fost găsită." }, { status: 404 });
  }

  const { settings } = await getSiteContent();
  const pdfBytes = await buildBookingConfirmationPdf({
    booking,
    settings,
    verifyBaseUrl: resolveOrigin(request),
  });

  const safeFileCode = booking.code.replace(/[^A-Za-z0-9_-]/g, "");

  return new NextResponse(Buffer.from(pdfBytes), {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="confirmare-${safeFileCode}.pdf"`,
      "Cache-Control": "private, no-store",
      "X-Robots-Tag": "noindex, nofollow",
    },
  });
}
