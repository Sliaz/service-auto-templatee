"use client";

import { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  MapPin,
  MessageCircle,
  Navigation,
  Phone,
  ShieldCheck,
} from "lucide-react";
import { Button, LinkButton } from "@/components/ui/Button";
import { OpenStatusLine } from "@/components/ui/OpenStatusLine";
import { getBucharestNow, WEEKDAY_LABELS } from "@/lib/booking/hours";
import { getGoogleMapsUrl } from "@/lib/seo/maps";
import { formatPhoneDisplay } from "@/lib/validation/phone";
import type { HomePage, SiteSettings, Weekday } from "@/types/content";

interface LocationSectionProps {
  settings: SiteSettings;
  home: HomePage;
}

const MAPS_CONSENT_KEY = "site_google_maps_consent_v1";
const MAPS_CONSENT_EVENT = "site:maps-consent-change";

const emptySubscribe = () => () => {};
const getTodaySnapshot = (): Weekday => getBucharestNow().weekday;
const getServerTodaySnapshot = (): Weekday | null => null;

function subscribeMapsConsent(onStoreChange: () => void) {
  window.addEventListener("storage", onStoreChange);
  window.addEventListener(MAPS_CONSENT_EVENT, onStoreChange);
  return () => {
    window.removeEventListener("storage", onStoreChange);
    window.removeEventListener(MAPS_CONSENT_EVENT, onStoreChange);
  };
}

function getMapsConsentSnapshot(): boolean {
  try {
    return window.localStorage.getItem(MAPS_CONSENT_KEY) === "accepted";
  } catch {
    return false;
  }
}

function getServerMapsConsentSnapshot(): boolean {
  return false;
}

function setStoredMapsConsent(accepted: boolean) {
  try {
    if (accepted) {
      window.localStorage.setItem(MAPS_CONSENT_KEY, "accepted");
    } else {
      window.localStorage.removeItem(MAPS_CONSENT_KEY);
    }
  } catch {
    // Ignore storage errors in restricted browsing modes; local state fallback still applies.
  }
  window.dispatchEvent(new Event(MAPS_CONSENT_EVENT));
}

export function LocationSection({ settings, home }: LocationSectionProps) {
  const today = useSyncExternalStore(
    emptySubscribe,
    getTodaySnapshot,
    getServerTodaySnapshot,
  );
  const storedConsent = useSyncExternalStore(
    subscribeMapsConsent,
    getMapsConsentSnapshot,
    getServerMapsConsentSnapshot,
  );
  const [sessionConsent, setSessionConsent] = useState(false);

  const mapsAccepted = storedConsent || sessionConsent;

  const { lat, lng, street, area, city, postalCode } = settings.address;
  const phoneDisplay = formatPhoneDisplay(settings.phone);
  const fullAddress = [
    street,
    area,
    [postalCode, city].filter(Boolean).join(" "),
  ]
    .filter(Boolean)
    .join(", ");

  const googleMapsUrl = getGoogleMapsUrl(settings.address);
  const googleMapsEmbedUrl = `https://maps.google.com/maps?q=${encodeURIComponent(fullAddress)}&ll=${lat},${lng}&z=16&hl=ro&output=embed`;
  const wazeUrl = `https://waze.com/ul?ll=${lat},${lng}&navigate=yes`;
  const whatsappUrl = settings.whatsapp
    ? `https://wa.me/${settings.whatsapp.replace(/\D/g, "")}`
    : null;

  const handleAcceptAndLoadMap = () => {
    setSessionConsent(true);
    setStoredMapsConsent(true);
  };

  const handleRevokeConsent = () => {
    setSessionConsent(false);
    setStoredMapsConsent(false);
  };

  return (
    <section
      id="locatie"
      className="relative z-10 scroll-mt-15 border-t border-line py-16 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <h2 className="font-display text-4xl font-extrabold leading-[0.98] tracking-tight text-ink sm:text-5xl lg:text-6xl">
            {home.locationHeading}
          </h2>
          <OpenStatusLine
            openingHours={settings.openingHours}
            variant="light"
          />
        </div>

        <div className="mt-9 grid gap-8 lg:grid-cols-12">
          <div className="flex flex-col justify-between gap-7 rounded-lg border border-line bg-surface p-6 shadow-[0_1px_2px_rgba(14,17,22,0.04)] sm:p-7 lg:col-span-5">
            <div>
              <h3 className="font-mono text-xs font-semibold uppercase tracking-[0.18em] text-ink-muted">
                Program de lucru
              </h3>

              <dl className="mt-4 divide-y divide-line text-sm">
                {settings.openingHours.map((entry) => {
                  const isToday = today === entry.day;
                  return (
                    <div
                      key={entry.day}
                      className={`flex items-center justify-between py-2.5 ${
                        isToday ? "font-bold text-ink" : "text-ink"
                      }`}
                    >
                      <dt className="flex items-center gap-2">
                        {isToday ? (
                          <span
                            aria-hidden="true"
                            className="h-2 w-2 rounded-full bg-brand"
                          />
                        ) : null}
                        <span>{WEEKDAY_LABELS[entry.day]}</span>
                        {isToday ? (
                          <span className="text-xs font-medium text-brand">
                            azi
                          </span>
                        ) : null}
                      </dt>
                      <dd
                        className={`tabular-data ${
                          entry.closed ? "text-ink-muted" : ""
                        }`}
                      >
                        {entry.closed || !entry.open || !entry.close
                          ? "Închis"
                          : `${entry.open} – ${entry.close}`}
                      </dd>
                    </div>
                  );
                })}
              </dl>
            </div>

            <div className="border-t border-line pt-6">
              <div className="flex items-start gap-2.5 text-sm leading-relaxed text-ink">
                <MapPin
                  className="mt-0.5 h-4 w-4 shrink-0 text-brand"
                  strokeWidth={2}
                  aria-hidden="true"
                />
                <span className="font-medium">{fullAddress}</span>
              </div>

              <div className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <LinkButton
                  href={googleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  variant="inverse"
                  size="md"
                  className="w-full"
                >
                  <Navigation
                    className="h-4 w-4 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    strokeWidth={2}
                    aria-hidden="true"
                  />
                  <span>Google Maps</span>
                </LinkButton>

                <LinkButton
                  href={wazeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  variant="outline"
                  size="md"
                  className="w-full"
                >
                  <span>Deschide Waze</span>
                  <ArrowUpRight
                    className="h-4 w-4 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    strokeWidth={2}
                    aria-hidden="true"
                  />
                </LinkButton>

                <LinkButton
                  href={`tel:${settings.phone}`}
                  variant="outline"
                  size="md"
                  className="w-full"
                >
                  <Phone
                    className="h-4 w-4 shrink-0 transition-transform duration-200 group-hover:-rotate-12"
                    strokeWidth={2}
                    aria-hidden="true"
                  />
                  <span className="tabular-data">{phoneDisplay}</span>
                </LinkButton>

                {whatsappUrl ? (
                  <LinkButton
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    variant="whatsapp"
                    size="md"
                    className="w-full"
                  >
                    <MessageCircle
                      className="h-4 w-4 shrink-0 transition-transform duration-200 group-hover:scale-110"
                      strokeWidth={2}
                      aria-hidden="true"
                    />
                    <span>WhatsApp</span>
                  </LinkButton>
                ) : null}
              </div>
            </div>
          </div>

          <div className="flex flex-col overflow-hidden rounded-lg border border-line bg-surface shadow-[0_1px_2px_rgba(14,17,22,0.04)] lg:col-span-7">
            <div className="relative flex flex-1 flex-col bg-canvas">
              {mapsAccepted ? (
                <iframe
                  title={`Hartă Google Maps ${settings.businessName} – ${fullAddress}`}
                  src={googleMapsEmbedUrl}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  className="h-80 w-full flex-1 border-0 sm:h-96 lg:min-h-[420px]"
                />
              ) : (
                <div
                  className="relative flex flex-1 flex-col justify-center bg-canvas p-6 sm:p-10 lg:min-h-[420px]"
                  style={{
                    backgroundImage:
                      "linear-gradient(to right, color-mix(in srgb, var(--color-line) 42%, transparent) 1px, transparent 1px), linear-gradient(to bottom, color-mix(in srgb, var(--color-line) 42%, transparent) 1px, transparent 1px)",
                    backgroundSize: "40px 40px",
                  }}
                >
                  <div className="mx-auto w-full max-w-lg">
                    <div className="flex items-start gap-3">
                      <ShieldCheck
                        className="mt-1 h-5 w-5 shrink-0 text-brand"
                        strokeWidth={2}
                        aria-hidden="true"
                      />
                      <div>
                        <h3 className="font-display text-2xl font-extrabold leading-tight text-ink">
                          Hartă interactivă Google Maps
                        </h3>
                        <p className="mt-1 text-sm font-medium text-ink">
                          {fullAddress}
                        </p>
                      </div>
                    </div>

                    <p className="mt-4 text-sm leading-relaxed text-ink-muted">
                      Pentru a-ți proteja confidențialitatea, harta nu se încarcă automat.
                      Apăsând butonul de mai jos, accepți{" "}
                      <Link
                        href="/termeni-si-conditii"
                        className="font-semibold text-ink underline underline-offset-4 transition-colors hover:text-brand"
                      >
                        Termenii și Condițiile
                      </Link>
                      ,{" "}
                      <Link
                        href="/politica-de-confidentialitate"
                        className="font-semibold text-ink underline underline-offset-4 transition-colors hover:text-brand"
                      >
                        Politica de Confidențialitate
                      </Link>{" "}
                      și transmiterea adresei tale IP către Google pentru afișarea hărții.
                    </p>

                    <div className="mt-6">
                      <Button
                        type="button"
                        variant="inverse"
                        size="md"
                        onClick={handleAcceptAndLoadMap}
                        className="w-full sm:w-auto"
                      >
                        <MapPin
                          className="h-4 w-4 shrink-0"
                          strokeWidth={2}
                          aria-hidden="true"
                        />
                        <span>Acceptă și încarcă harta Google Maps</span>
                      </Button>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t border-line bg-surface px-5 py-3.5 text-xs text-ink-muted">
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                <span className="tabular-data">
                  GPS: {lat.toFixed(4)}, {lng.toFixed(4)}
                </span>
                {mapsAccepted ? (
                  <button
                    type="button"
                    onClick={handleRevokeConsent}
                    className="cursor-pointer font-medium text-ink-muted underline underline-offset-4 transition-colors hover:text-ink"
                  >
                    Ascunde harta
                  </button>
                ) : null}
              </div>

              <a
                href={googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex items-center gap-1 font-semibold text-ink transition-colors hover:text-brand"
              >
                <span>Deschide harta în Google Maps</span>
                <ArrowUpRight
                  className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  aria-hidden="true"
                />
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
