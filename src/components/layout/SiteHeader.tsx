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
  const [hiddenPath, setHiddenPath] = useState<string | null>(null);
  const compact = !isHome || heroHidden;
  const mobileHidden = hiddenPath === pathname;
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

  useEffect(() => {
    let lastY = window.scrollY;
    let accumulatedDelta = 0;
    let rafId = 0;

    const update = () => {
      rafId = 0;
      const currentY = Math.max(0, window.scrollY);
      const delta = currentY - lastY;
      lastY = currentY;

      if (currentY <= 76) {
        accumulatedDelta = 0;
        setHiddenPath(null);
        return;
      }

      if (delta === 0) return;

      const atBottom =
        currentY + window.innerHeight >= document.documentElement.scrollHeight - 4;
      if (atBottom && delta < 0) return;

      if (
        (delta > 0 && accumulatedDelta < 0) ||
        (delta < 0 && accumulatedDelta > 0)
      ) {
        accumulatedDelta = 0;
      }
      accumulatedDelta += delta;

      if (accumulatedDelta > 10) {
        accumulatedDelta = 0;
        setHiddenPath(pathname);
      } else if (accumulatedDelta < -8) {
        accumulatedDelta = 0;
        setHiddenPath(null);
      }
    };

    const onScroll = () => {
      if (rafId !== 0) return;
      rafId = window.requestAnimationFrame(update);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (rafId !== 0) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, [pathname]);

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
        className={`fixed inset-x-0 top-0 z-40 overflow-hidden bg-inverse text-inverse-ink will-change-[translate,transform] transition-[translate,transform,height,box-shadow] duration-[350ms] ease-[cubic-bezier(0.22,1,0.36,1)] focus-within:translate-y-0 focus-within:pointer-events-auto md:translate-y-0 md:pointer-events-auto md:duration-500 ${
          compact
            ? mobileHidden
              ? "h-15 shadow-none md:shadow-[0_6px_24px_rgba(0,0,0,0.28)]"
              : "h-15 shadow-[0_6px_24px_rgba(0,0,0,0.28)]"
            : "h-19 sm:h-22"
        } ${
          mobileHidden ? "-translate-y-full pointer-events-none" : "translate-y-0"
        }`}
      >
        <div className="mx-auto flex h-full max-w-6xl items-center justify-between gap-3 px-4 sm:gap-4 sm:px-6">
          <Link
            href={isHome ? "#hero" : "/"}
            aria-label={
              isHome
                ? `${settings.businessName} — mergi sus`
                : `${settings.businessName} — pagina principală`
            }
            className="group flex min-h-11 min-w-0 shrink items-center gap-2.5 py-1 sm:gap-3"
          >
            {settings.logo ? (
              <Image
                src={settings.logo.url}
                alt={settings.logo.alt || settings.businessName}
                width={settings.logo.width}
                height={settings.logo.height}
                className={`h-9 w-auto origin-left object-contain transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] sm:h-11 ${
                  compact ? "scale-[0.75]" : "scale-100"
                }`}
                priority
              />
            ) : (
              <span
                className={`flex min-w-0 origin-left items-center gap-2.5 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] sm:gap-3 ${
                  compact ? "scale-[0.88] sm:scale-[0.74]" : "scale-100"
                }`}
              >
                <span
                  aria-hidden="true"
                  className="h-3 w-3 shrink-0 rounded-full bg-brand transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-125 sm:h-4 sm:w-4"
                />
                <span className="flex min-w-0 flex-col leading-none">
                  <span className="font-display truncate whitespace-nowrap text-xl font-extrabold uppercase tracking-tight text-inverse-ink sm:text-[2.25rem]">
                    {settings.businessName}
                  </span>
                  {settings.tagline ? (
                    <span
                      className={`mt-1 truncate whitespace-nowrap text-[11px] font-medium text-inverse-ink/70 transition-opacity duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] sm:text-sm ${
                        compact ? "hidden sm:block sm:opacity-80" : "opacity-100"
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

          <div className="flex shrink-0 items-center gap-2.5">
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

            <div className="hidden lg:block">
              <LinkButton
                href={sectionHref("#programare")}
                variant="brand"
                size="md"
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
        </div>
      </header>
    </>
  );
}
