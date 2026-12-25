import Link from "next/link";
import { ArrowUpRight, Shield } from "lucide-react";
import { formatPhoneDisplay } from "@/lib/validation/phone";
import type { SiteSettings } from "@/types/content";

interface SiteFooterProps {
  settings: SiteSettings;
}

export function SiteFooter({ settings }: SiteFooterProps) {
  const phoneDisplay = formatPhoneDisplay(settings.phone);
  const fullAddress = [
    settings.address.street,
    settings.address.area,
    [settings.address.postalCode, settings.address.city].filter(Boolean).join(" "),
  ]
    .filter(Boolean)
    .join(", ");

  const anpcUrl = settings.legal?.anpcUrl || "https://anpc.ro/";
  const salUrl = settings.legal?.salUrl || "https://anpc.ro/ce-este-sal/";
  const solUrl =
    settings.legal?.solUrl || "https://consumer-redress.ec.europa.eu/index_ro";

  return (
    <footer
      data-surface="inverse"
      className="relative z-10 border-t border-inverse-ink/12 bg-inverse pb-24 text-inverse-ink md:pb-14"
    >
      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:py-16">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <div className="flex items-center gap-2.5">
              <span
                aria-hidden="true"
                className="h-2.5 w-2.5 rounded-full bg-brand"
              />
              <p className="font-display text-2xl font-extrabold uppercase tracking-tight sm:text-3xl">
                {settings.businessName}
              </p>
            </div>
            {settings.tagline ? (
              <p className="mt-1.5 text-sm text-inverse-ink/70">
                {settings.tagline}
              </p>
            ) : null}
            <p className="mt-5 max-w-xs text-sm leading-relaxed text-inverse-ink/80">
              {fullAddress}
            </p>
            {settings.legal?.legalName || settings.legal?.cui ? (
              <p className="mt-3 max-w-xs text-xs leading-relaxed text-inverse-ink/60">
                {[settings.legal.legalName, settings.legal.cui, settings.legal.regCom]
                  .filter(Boolean)
                  .join(" · ")}
              </p>
            ) : null}
          </div>

          <div className="lg:col-span-3">
            <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-inverse-ink/55">
              Contact direct
            </p>
            <ul className="mt-4 space-y-1 text-sm">
              <li>
                <a
                  href={`tel:${settings.phone}`}
                  className="tabular-data group inline-flex min-h-11 items-center gap-1.5 text-base font-semibold text-inverse-ink transition-colors hover:text-brand"
                >
                  <span>{phoneDisplay}</span>
                  <ArrowUpRight
                    className="h-4 w-4 opacity-50 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100"
                    aria-hidden="true"
                  />
                </a>
              </li>
              {settings.email ? (
                <li>
                  <a
                    href={`mailto:${settings.email}`}
                    className="inline-flex min-h-11 items-center text-inverse-ink/80 transition-colors hover:text-brand"
                  >
                    {settings.email}
                  </a>
                </li>
              ) : null}
            </ul>
          </div>

          <div className="lg:col-span-2">
            <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-inverse-ink/55">
              Navigare
            </p>
            <ul className="mt-4 space-y-1 text-sm">
              <li>
                <Link
                  href="/#servicii"
                  className="inline-flex min-h-11 items-center text-inverse-ink/80 transition-colors hover:text-brand"
                >
                  Servicii și tarife
                </Link>
              </li>
              <li>
                <Link
                  href="/#programare"
                  className="inline-flex min-h-11 items-center text-inverse-ink/80 transition-colors hover:text-brand"
                >
                  Programare online
                </Link>
              </li>
              <li>
                <Link
                  href="/#recenzii"
                  className="inline-flex min-h-11 items-center text-inverse-ink/80 transition-colors hover:text-brand"
                >
                  Recenzii
                </Link>
              </li>
              <li>
                <Link
                  href="/#locatie"
                  className="inline-flex min-h-11 items-center text-inverse-ink/80 transition-colors hover:text-brand"
                >
                  Program și locație
                </Link>
              </li>
              <li>
                <Link
                  href="/#intrebari"
                  className="inline-flex min-h-11 items-center text-inverse-ink/80 transition-colors hover:text-brand"
                >
                  Întrebări frecvente
                </Link>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-3">
            <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-inverse-ink/55">
              Informații legale
            </p>
            <ul className="mt-4 space-y-1 text-sm">
              <li>
                <Link
                  href="/termeni-si-conditii"
                  className="inline-flex min-h-11 items-center text-inverse-ink/80 transition-colors hover:text-brand"
                >
                  Termeni și Condiții
                </Link>
              </li>
              <li>
                <Link
                  href="/politica-de-confidentialitate"
                  className="inline-flex min-h-11 items-center text-inverse-ink/80 transition-colors hover:text-brand"
                >
                  Politica de Confidențialitate
                </Link>
              </li>
              <li>
                <a
                  href={anpcUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group inline-flex min-h-11 items-center gap-1.5 text-inverse-ink/80 transition-colors hover:text-brand"
                >
                  <span>Protecția Consumatorului (ANPC)</span>
                  <ArrowUpRight
                    className="h-3.5 w-3.5 opacity-60 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100"
                    aria-hidden="true"
                  />
                </a>
              </li>
            </ul>

            <div className="mt-4 flex flex-wrap gap-2.5">
              <a
                href={salUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="ANPC – Soluționarea Alternativă a Litigiilor (SAL)"
                className="group inline-flex min-h-11 items-center gap-2 rounded-md border border-inverse-ink/25 bg-inverse-ink/[0.04] px-3.5 py-2 text-xs font-semibold text-inverse-ink transition-colors hover:border-inverse-ink/60 hover:bg-inverse-ink/10"
              >
                <Shield
                  className="h-3.5 w-3.5 shrink-0 text-brand"
                  strokeWidth={2}
                  aria-hidden="true"
                />
                <span>ANPC · SAL</span>
                <ArrowUpRight
                  className="h-3.5 w-3.5 opacity-60 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100"
                  aria-hidden="true"
                />
              </a>

              <a
                href={solUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Soluționarea Online a Litigiilor (SOL – Uniunea Europeană)"
                className="group inline-flex min-h-11 items-center gap-2 rounded-md border border-inverse-ink/25 bg-inverse-ink/[0.04] px-3.5 py-2 text-xs font-semibold text-inverse-ink transition-colors hover:border-inverse-ink/60 hover:bg-inverse-ink/10"
              >
                <Shield
                  className="h-3.5 w-3.5 shrink-0 text-brand"
                  strokeWidth={2}
                  aria-hidden="true"
                />
                <span>Litigii UE · SOL</span>
                <ArrowUpRight
                  className="h-3.5 w-3.5 opacity-60 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100"
                  aria-hidden="true"
                />
              </a>
            </div>
          </div>
        </div>

        <div className="mt-12 border-t border-inverse-ink/12 pt-6 text-xs text-inverse-ink/60 sm:flex sm:items-center sm:justify-between sm:gap-4">
          <p>© {settings.businessName}</p>
          {settings.isDemo ? (
            <p className="mt-2 sm:mt-0">
              Site demonstrativ — datele firmei, tarifele și fotografiile au rol de prezentare.
            </p>
          ) : null}
        </div>
      </div>
    </footer>
  );
}
