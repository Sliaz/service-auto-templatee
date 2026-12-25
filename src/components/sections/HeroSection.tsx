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
      className="relative flex min-h-[calc(100svh-4.75rem)] items-end overflow-hidden bg-inverse text-inverse-ink max-md:z-[6] md:min-h-[calc(100svh-5.5rem)]"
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
        aria-hidden="true"
        className="absolute inset-0 z-[1] bg-gradient-to-t from-inverse via-inverse/70 to-inverse/20 lg:bg-gradient-to-r lg:from-inverse/95 lg:via-inverse/65 lg:to-inverse/15"
      />

      {/* Mobile compositor-locked seam ribbon: seals the bottom edge of the hero photo with zero scroll lag */}
      <svg
        aria-hidden="true"
        viewBox="0 0 600 120"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-x-0 -bottom-px z-[6] block h-24 w-full md:hidden"
      >
        {/* Solid canvas fill covering the bottom edge of the photo completely */}
        <path
          d="M -20 68 C 120 42, 240 86, 380 62 C 480 44, 550 56, 620 66 L 620 124 L -20 124 Z"
          fill="var(--color-canvas)"
        />
        {/* Cohesive multi-strand ribbon matching ScrollMorphCanvas palette */}
        <path
          d="M -20 44 C 120 18, 240 62, 380 38 C 480 20, 550 32, 620 42"
          fill="none"
          stroke="color-mix(in srgb, var(--color-canvas) 88%, var(--color-ink))"
          strokeOpacity="0.88"
          strokeWidth="22"
        />
        <path
          d="M -20 58 C 120 32, 240 76, 380 52 C 480 34, 550 46, 620 56"
          fill="none"
          stroke="var(--color-brand)"
          strokeOpacity="0.86"
          strokeWidth="14"
        />
        <path
          d="M -20 71 C 120 45, 240 89, 380 65 C 480 47, 550 59, 620 69"
          fill="none"
          stroke="color-mix(in srgb, var(--color-brand) 72%, black)"
          strokeOpacity="0.68"
          strokeWidth="8"
        />
        <path
          d="M -20 82 C 120 56, 240 100, 380 76 C 480 58, 550 70, 620 80"
          fill="none"
          stroke="var(--color-ink)"
          strokeOpacity="0.34"
          strokeWidth="6"
        />
        <path
          d="M -20 30 C 120 4, 240 48, 380 24 C 480 6, 550 18, 620 28"
          fill="none"
          stroke="var(--color-brand)"
          strokeOpacity="0.72"
          strokeWidth="4"
        />
        <path
          d="M -20 64 C 120 38, 240 82, 380 58 C 480 40, 550 52, 620 62"
          fill="none"
          stroke="color-mix(in srgb, var(--color-canvas) 88%, var(--color-ink))"
          strokeOpacity="0.78"
          strokeWidth="2"
        />
      </svg>

      <div className="relative z-20 mx-auto w-full max-w-6xl px-4 pb-28 pt-24 sm:px-6 sm:pb-28 lg:py-28">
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
