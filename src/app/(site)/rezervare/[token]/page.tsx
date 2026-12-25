import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Download,
  Phone,
  XCircle,
} from "lucide-react";
import { LinkButton } from "@/components/ui/Button";
import { isValidVerificationToken } from "@/lib/booking/code";
import { getBookingRepository } from "@/lib/booking/repository";
import type { BookingStatus } from "@/lib/booking/types";
import { formatPhoneDisplay } from "@/lib/validation/phone";
import { getSiteContent } from "@/sanity/lib/fetch";

export const metadata: Metadata = {
  title: "Verificare programare",
  robots: {
    index: false,
    follow: false,
  },
};

function formatDateRo(isoDate: string): string {
  const [year, month, day] = isoDate.split("-");
  if (!year || !month || !day) return isoDate;
  return `${day}.${month}.${year}`;
}

function getStatusMeta(status: BookingStatus): {
  title: string;
  subtitle: string;
  label: string;
  tone: "valid" | "done" | "cancelled";
} {
  switch (status) {
    case "confirmed":
      return {
        title: "Programare validă și confirmată",
        subtitle: "Programarea este activă în calendarul atelierului.",
        label: "Confirmată",
        tone: "valid",
      };
    case "new":
      return {
        title: "Programare validă",
        subtitle: "Programarea este înregistrată și activă în sistem.",
        label: "Activă",
        tone: "valid",
      };
    case "done":
      return {
        title: "Lucrare finalizată",
        subtitle: "Această programare a fost deja marcată ca finalizată.",
        label: "Finalizată",
        tone: "done",
      };
    case "cancelled":
      return {
        title: "Programare anulată",
        subtitle: "Această programare nu mai este valabilă.",
        label: "Anulată",
        tone: "cancelled",
      };
  }
}

async function BookingVerificationContent({
  paramsPromise,
}: {
  paramsPromise: Promise<{ token: string }>;
}) {
  const [{ token }, { settings }] = await Promise.all([
    paramsPromise,
    getSiteContent(),
  ]);

  const phoneDisplay = formatPhoneDisplay(settings.phone);
  const booking = isValidVerificationToken(token)
    ? await getBookingRepository().findByToken(token)
    : null;

  if (!booking) {
    return (
      <div className="rounded-lg border border-danger/30 bg-surface p-6 shadow-[0_1px_2px_rgba(14,17,22,0.04)] sm:p-8">
        <div className="flex items-start gap-3.5">
          <AlertCircle
            className="mt-0.5 h-6 w-6 shrink-0 text-danger"
            strokeWidth={2}
            aria-hidden="true"
          />
          <div>
            <h1 className="font-display text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
              Programare negăsită sau invalidă
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-ink-muted">
              Codul QR scanat nu corespunde unei programări active. Verifică dacă ai
              folosit ultimul PDF generat sau contactează-ne telefonic.
            </p>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap gap-3">
          <LinkButton
            href={`tel:${settings.phone}`}
            variant="inverse"
            size="md"
          >
            <Phone
              className="h-4 w-4 shrink-0"
              strokeWidth={2}
              aria-hidden="true"
            />
            <span className="tabular-data">{phoneDisplay}</span>
          </LinkButton>

          <LinkButton
            href="/"
            variant="outline"
            size="md"
          >
            Înapoi la pagina principală
          </LinkButton>
        </div>
      </div>
    );
  }

  const statusMeta = getStatusMeta(booking.status);
  const fullAddress = [
    settings.address.street,
    settings.address.area,
    [settings.address.postalCode, settings.address.city].filter(Boolean).join(" "),
  ]
    .filter(Boolean)
    .join(", ");

  const bannerClasses =
    statusMeta.tone === "valid"
      ? "border-success/30 bg-success-surface text-success"
      : statusMeta.tone === "cancelled"
        ? "border-danger/30 bg-danger-surface text-danger"
        : "border-line bg-canvas text-ink";

  return (
    <div className="overflow-hidden rounded-lg border border-line bg-surface shadow-[0_1px_2px_rgba(14,17,22,0.04)]">
      <div className={`border-b px-6 py-5 sm:px-8 ${bannerClasses}`}>
        <div className="flex items-start gap-3.5">
          {statusMeta.tone === "cancelled" ? (
            <XCircle
              className="mt-0.5 h-6 w-6 shrink-0"
              strokeWidth={2.2}
              aria-hidden="true"
            />
          ) : (
            <CheckCircle2
              className="mt-0.5 h-6 w-6 shrink-0"
              strokeWidth={2.2}
              aria-hidden="true"
            />
          )}
          <div>
            <h1 className="font-display text-2xl font-extrabold leading-tight tracking-tight sm:text-3xl">
              {statusMeta.title}
            </h1>
            <p className="mt-1 text-sm opacity-90">{statusMeta.subtitle}</p>
          </div>
        </div>
      </div>

      <div className="p-6 sm:p-8">
        <dl className="divide-y divide-line text-sm">
          <div className="flex items-baseline justify-between gap-4 py-3.5">
            <dt className="shrink-0 text-ink-muted">Cod programare</dt>
            <dd className="tabular-data text-right text-base font-bold text-ink">
              {booking.code}
            </dd>
          </div>

          <div className="flex items-baseline justify-between gap-4 py-3.5">
            <dt className="shrink-0 text-ink-muted">Stare</dt>
            <dd className="text-right font-semibold text-ink">{statusMeta.label}</dd>
          </div>

          <div className="flex items-baseline justify-between gap-4 py-3.5">
            <dt className="shrink-0 text-ink-muted">Număr înmatriculare</dt>
            <dd className="tabular-data text-right text-base font-bold text-ink">
              {booking.plate}
            </dd>
          </div>

          <div className="flex items-baseline justify-between gap-4 py-3.5">
            <dt className="shrink-0 text-ink-muted">Serviciu</dt>
            <dd className="text-right font-semibold text-ink">
              {booking.serviceTitle}
            </dd>
          </div>

          <div className="flex items-baseline justify-between gap-4 py-3.5">
            <dt className="shrink-0 text-ink-muted">Data și ora</dt>
            <dd className="tabular-data text-right font-semibold text-ink">
              {booking.kind === "slot" && booking.date && booking.startTime ? (
                <>
                  <span className="whitespace-nowrap">
                    {formatDateRo(booking.date)} · {booking.startTime}
                  </span>{" "}
                  <span className="whitespace-nowrap text-ink-muted">
                    (~{booking.durationMinutes} min)
                  </span>
                </>
              ) : (
                "Cerere ofertă (confirmare telefonică)"
              )}
            </dd>
          </div>

          <div className="flex items-baseline justify-between gap-4 py-3.5">
            <dt className="shrink-0 text-ink-muted">Atelier</dt>
            <dd className="text-right font-medium text-ink">
              {settings.businessName} · {fullAddress}
            </dd>
          </div>
        </dl>

        <div className="mt-7 flex flex-wrap gap-3">
          <LinkButton
            href={`/api/bookings/${token}/pdf`}
            variant="brand"
            size="md"
          >
            <Download
              className="h-4 w-4 shrink-0"
              strokeWidth={2.2}
              aria-hidden="true"
            />
            <span>Descarcă PDF-ul confirmării</span>
          </LinkButton>

          <LinkButton
            href={`tel:${settings.phone}`}
            variant="outline"
            size="md"
          >
            <Phone
              className="h-4 w-4 shrink-0"
              strokeWidth={2}
              aria-hidden="true"
            />
            <span className="tabular-data">{phoneDisplay}</span>
          </LinkButton>
        </div>
      </div>
    </div>
  );
}

export default function BookingVerificationPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  return (
    <section className="relative z-10 pb-24 pt-10 sm:py-16 lg:py-20">
      <div className="mx-auto max-w-2xl px-4 sm:px-6">
        <Link
          href="/"
          className="group inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-ink-muted transition-colors hover:text-ink"
        >
          <ArrowLeft
            className="h-4 w-4 transition-transform duration-200 group-hover:-translate-x-0.5"
            strokeWidth={2}
            aria-hidden="true"
          />
          <span>Înapoi la pagina principală</span>
        </Link>

        <div className="mt-6">
          <Suspense
            fallback={
              <div className="rounded-lg border border-line bg-surface p-8 text-sm text-ink-muted">
                Se verifică programarea...
              </div>
            }
          >
            <BookingVerificationContent paramsPromise={params} />
          </Suspense>
        </div>
      </div>
    </section>
  );
}
