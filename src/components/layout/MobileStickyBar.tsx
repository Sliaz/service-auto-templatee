"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { CalendarCheck, Navigation, Phone } from "lucide-react";

interface MobileStickyBarProps {
  phone: string;
  mapsUrl: string;
}

export function MobileStickyBar({ phone, mapsUrl }: MobileStickyBarProps) {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const [heroHidden, setHeroHidden] = useState(false);
  const visible = !isHome || heroHidden;

  useEffect(() => {
    if (!isHome) return;
    const hero = document.getElementById("hero");
    if (!hero) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        setHeroHidden(!entry.isIntersecting);
      },
      { threshold: 0.15 },
    );

    observer.observe(hero);
    return () => observer.disconnect();
  }, [isHome]);

  return (
    <nav
      aria-label="Acțiuni rapide"
      data-surface="inverse"
      className={`fixed inset-x-0 bottom-0 z-50 border-t border-inverse-ink/20 bg-inverse/98 shadow-[0_-4px_16px_rgba(0,0,0,0.22)] backdrop-blur-sm transition-transform duration-200 md:hidden ${
        visible ? "translate-y-0" : "translate-y-full pointer-events-none"
      }`}
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
    >
      <div className="grid grid-cols-3 divide-x divide-inverse-ink/15">
        <a
          href={`tel:${phone}`}
          className="flex min-h-14 flex-col items-center justify-center gap-1 px-2 py-2 text-xs font-semibold text-inverse-ink active:bg-inverse-ink/10"
        >
          <Phone
            className="h-4 w-4"
            strokeWidth={2}
            aria-hidden="true"
          />
          <span>Sună</span>
        </a>

        <a
          href={mapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex min-h-14 flex-col items-center justify-center gap-1 px-2 py-2 text-xs font-semibold text-inverse-ink active:bg-inverse-ink/10"
        >
          <Navigation
            className="h-4 w-4"
            strokeWidth={2}
            aria-hidden="true"
          />
          <span>Traseu</span>
        </a>

        <Link
          href={isHome ? "#programare" : "/#programare"}
          className="flex min-h-14 flex-col items-center justify-center gap-1 bg-brand px-2 py-2 text-xs font-bold text-brand-foreground active:brightness-90"
        >
          <CalendarCheck
            className="h-4 w-4"
            strokeWidth={2.2}
            aria-hidden="true"
          />
          <span>Programează</span>
        </Link>
      </div>
    </nav>
  );
}
