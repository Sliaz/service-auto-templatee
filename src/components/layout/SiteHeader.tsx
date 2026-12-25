"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, Phone } from "lucide-react";
import { LinkButton } from "@/components/ui/Button";
import { formatPhoneDisplay } from "@/lib/validation/phone";
import type { SiteSettings } from "@/types/content";

interface SiteHeaderProps {
  settings: SiteSettings;
}

const NAV_LINKS = [
  { hash: "#servicii", label: "Servicii" },
  { hash: "#programare", label: "Programare" },
  { hash: "#recenzii", label: "Recenzii" },
  { hash: "#locatie", label: "Program și locație" },
  { hash: "#intrebari", label: "Întrebări" },
] as const;

export function SiteHeader({ settings }: SiteHeaderProps) {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const [heroHidden, setHeroHidden] = useState(false);
  const compact = !isHome || heroHidden;
  const phoneDisplay = formatPhoneDisplay(settings.phone);

  useEffect(() => {
    if (!isHome) return;
    const hero = document.getElementById("hero");
    if (!hero) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        setHeroHidden(!entry.isIntersecting);
      },
      { threshold: 0.12 },
    );

    observer.observe(hero);
    return () => observer.disconnect();
  }, [isHome]);

  const sectionHref = (hash: string) => (isHome ? hash : `/${hash}`);

  return (
    <>
      {/* Static in-flow spacer matching the expanded header height so compacting never shifts page scroll */}
      <div
        aria-hidden="true"
        className={isHome ? "h-19 shrink-0 bg-inverse sm:h-22" : "h-15 shrink-0 bg-inverse"}
      />

      <header
        data-surface="inverse"
        className={`fixed inset-x-0 top-0 z-40 bg-inverse text-inverse-ink transition-[height,box-shadow] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          compact ? "h-15 shadow-[0_6px_24px_rgba(0,0,0,0.28)]" : "h-19 sm:h-22"
        }`}
      >
        <div className="mx-auto flex h-full max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <Link
            href={isHome ? "#hero" : "/"}
            aria-label={
              isHome
                ? `${settings.businessName} — mergi sus`
                : `${settings.businessName} — pagina principală`
            }
            className="group flex min-h-11 items-center gap-3 py-1"
          >
            {settings.logo ? (
              <Image
                src={settings.logo.url}
                alt={settings.logo.alt || settings.businessName}
                width={settings.logo.width}
                height={settings.logo.height}
                className={`h-10 w-auto origin-left object-contain transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] sm:h-11 ${
                  compact ? "scale-[0.7]" : "scale-100"
                }`}
                priority
              />
            ) : (
              <span
                className={`flex origin-left items-center gap-3 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  compact ? "scale-[0.82] sm:scale-[0.72]" : "scale-100"
                }`}
              >
                <span
                  aria-hidden="true"
                  className="h-3.5 w-3.5 shrink-0 rounded-full bg-brand transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-125 sm:h-4 sm:w-4"
                />
                <span className="flex flex-col leading-none">
                  <span className="font-display text-2xl font-extrabold uppercase tracking-tight text-inverse-ink sm:text-[2.25rem]">
                    {settings.businessName}
                  </span>
                  {settings.tagline ? (
                    <span
                      className={`mt-1 text-xs font-medium text-inverse-ink/70 transition-opacity duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] sm:text-sm ${
                        compact ? "opacity-80" : "opacity-100"
                      }`}
                    >
                      {settings.tagline}
                    </span>
                  ) : null}
                </span>
              </span>
            )}
          </Link>

          <nav
            aria-label="Navigare principală"
            className="hidden items-center gap-5 md:flex lg:gap-7"
          >
            {NAV_LINKS.map((item) => (
              <Link
                key={item.hash}
                href={sectionHref(item.hash)}
                className="nav-link-slide inline-flex min-h-11 items-center whitespace-nowrap text-sm font-medium text-inverse-ink/80 transition-colors hover:text-inverse-ink"
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-2.5">
            <LinkButton
              href={`tel:${settings.phone}`}
              variant="outlineInverse"
              size="md"
              aria-label={`Sună la ${phoneDisplay}`}
            >
              <Phone
                className="h-4 w-4 shrink-0 transition-transform duration-200 group-hover:-rotate-12"
                strokeWidth={2}
                aria-hidden="true"
              />
              <span className="tabular-data hidden sm:inline">{phoneDisplay}</span>
              <span className="sm:hidden">Sună</span>
            </LinkButton>

            <LinkButton
              href={sectionHref("#programare")}
              variant="brand"
              size="md"
              className="hidden lg:inline-flex"
            >
              <span>Programează</span>
              <ArrowUpRight
                className="h-4 w-4 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                strokeWidth={2.2}
                aria-hidden="true"
              />
            </LinkButton>
          </div>
        </div>
      </header>
    </>
  );
}
