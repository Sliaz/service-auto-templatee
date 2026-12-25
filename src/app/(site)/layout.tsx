import { Suspense, type CSSProperties, type ReactNode } from "react";
import type { Metadata } from "next";
import { MobileStickyBar } from "@/components/layout/MobileStickyBar";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { AtelierCurtain } from "@/components/motion/AtelierCurtain";
import { AtelierCurtainView } from "@/components/motion/AtelierCurtainView";
import { ScrollMorphCanvas } from "@/components/motion/ScrollMorphCanvas";
import { SmoothScrollProvider } from "@/components/motion/SmoothScrollProvider";
import { buildAutoRepairJsonLd } from "@/lib/seo/json-ld";
import { getGoogleMapsUrl } from "@/lib/seo/maps";
import { buildSiteMetadata } from "@/lib/seo/metadata";
import { getSiteContent } from "@/sanity/lib/fetch";

export async function generateMetadata(): Promise<Metadata> {
  const content = await getSiteContent();
  return buildSiteMetadata(content);
}

export default async function SiteLayout({ children }: { children: ReactNode }) {
  const content = await getSiteContent();
  const { theme } = content.settings;
  const jsonLd = buildAutoRepairJsonLd(content);

  const themeVars = {
    "--color-canvas": theme.canvas,
    "--color-surface": theme.surface,
    "--color-ink": theme.ink,
    "--color-ink-muted": theme.inkMuted,
    "--color-line": theme.line,
    "--color-brand": theme.brand,
    "--color-brand-foreground": theme.brandForeground,
    "--color-inverse": theme.inverse,
    "--color-inverse-ink": theme.inverseInk,
  } as CSSProperties;

  const googleMapsUrl = getGoogleMapsUrl(content.settings.address);

  return (
    <div
      style={themeVars}
      className="relative flex min-h-screen flex-col bg-canvas text-ink"
    >
      <SmoothScrollProvider />
      <Suspense
        fallback={
          <AtelierCurtainView businessName={content.settings.businessName} />
        }
      >
        <AtelierCurtain businessName={content.settings.businessName} />
      </Suspense>
      <Suspense fallback={null}>
        <ScrollMorphCanvas />
      </Suspense>

      <a
        href="#continut"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[110] focus:rounded-md focus:bg-brand focus:px-4 focus:py-2 focus:text-sm focus:font-bold focus:text-brand-foreground"
      >
        Sari la conținut
      </a>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <Suspense
        fallback={
          <div
            aria-hidden="true"
            className="h-19 shrink-0 bg-inverse sm:h-22"
          />
        }
      >
        <SiteHeader settings={content.settings} />
      </Suspense>

      <main
        id="continut"
        className="flex-1 overflow-x-clip"
      >
        {children}
      </main>

      <SiteFooter settings={content.settings} />

      <Suspense fallback={null}>
        <MobileStickyBar
          phone={content.settings.phone}
          mapsUrl={googleMapsUrl}
        />
      </Suspense>
    </div>
  );
}
