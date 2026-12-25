import Image from "next/image";
import { ArrowUpRight, MapPin, Phone } from "lucide-react";
import { LinkButton } from "@/components/ui/Button";
import { OpenStatusLine } from "@/components/ui/OpenStatusLine";
import { formatPhoneDisplay } from "@/lib/validation/phone";
import type { HomePage, SiteSettings } from "@/types/content";

interface HeroSectionProps {
  settings: SiteSettings;
  home: HomePage;
}

export function HeroSection({ settings, home }: HeroSectionProps) {
  const phoneDisplay = formatPhoneDisplay(settings.phone);
  const locationLine = [settings.address.area, settings.address.city]
    .filter(Boolean)
    .join(", ");

  return (
    <section
      id="hero"
      data-surface="inverse"
      className="relative flex min-h-[calc(100svh-4.75rem)] items-end overflow-x-clip bg-inverse text-inverse-ink md:min-h-[calc(100svh-5.5rem)]"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <Image
          src={home.heroImage.url}
          alt={home.heroImage.alt}
          fill
          priority
          sizes="100vw"
          className="z-0 object-cover object-[72%_center] sm:object-[64%_center] lg:object-center"
        />

        {/* Directional dark scrim for guaranteed legibility on left/bottom */}
        <div
          className="absolute inset-0 z-[1] bg-gradient-to-t from-inverse via-inverse/70 to-inverse/20 lg:bg-gradient-to-r lg:from-inverse/95 lg:via-inverse/65 lg:to-inverse/15"
        />
      </div>

      {/* Mobile compositor-locked canvas for the hero-seam ribbon (0ms scroll lag on iOS/Android) */}
      <canvas
        id="hero-seam-canvas"
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 -bottom-24 z-[6] block h-48 w-full md:hidden"
      />

      <div className="relative z-20 mx-auto w-full max-w-6xl px-4 pb-24 pt-24 sm:px-6 sm:pb-28 lg:py-28">
        <div className="max-w-2xl">
          <OpenStatusLine
            openingHours={settings.openingHours}
            variant="inverse"
          />

          <h1 className="font-display mt-5 text-[2.65rem] font-extrabold leading-[0.96] tracking-tight text-inverse-ink sm:text-6xl lg:text-[4.5rem]">
            {home.heroHeading}
          </h1>

          <p className="mt-5 max-w-[46ch] text-base leading-relaxed text-inverse-ink/88 sm:text-lg">
            {home.heroSubheading}
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
            <LinkButton
              href="#programare"
              variant="brand"
              size="lg"
              className="w-full sm:w-auto sm:min-w-56"
            >
              <span>{home.primaryCtaLabel}</span>
              <ArrowUpRight
                className="h-4 w-4 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                strokeWidth={2.2}
                aria-hidden="true"
              />
            </LinkButton>

            <LinkButton
              href={`tel:${settings.phone}`}
              variant="outlineInverse"
              size="lg"
              className="w-full sm:w-auto"
            >
              <Phone
                className="h-4 w-4 shrink-0 transition-transform duration-200 group-hover:-rotate-12"
                strokeWidth={2}
                aria-hidden="true"
              />
              <span>{home.callCtaLabel}</span>
              <span className="tabular-data text-sm opacity-90">
                {phoneDisplay}
              </span>
            </LinkButton>
          </div>

          <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-inverse-ink/18 pt-5 text-xs text-inverse-ink/85 sm:text-sm">
            <span className="inline-flex items-center gap-2">
              <MapPin
                className="h-4 w-4 shrink-0 text-brand"
                strokeWidth={2}
                aria-hidden="true"
              />
              <span>
                {settings.address.street}
                {locationLine ? ` · ${locationLine}` : ""}
              </span>
            </span>
            <span className="tabular-data text-inverse-ink/80">
              {settings.bays} {settings.bays === 1 ? "post de lucru" : "elevatoare"} · 30–60 min
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
