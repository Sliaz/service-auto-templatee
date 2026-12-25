import type { Metadata } from "next";
import type { SiteContent } from "@/types/content";
import { getSiteBaseUrl } from "./json-ld";

export function buildSiteMetadata(content: SiteContent): Metadata {
  const { settings, home } = content;
  const baseUrl = getSiteBaseUrl();

  const title =
    settings.seoTitle ||
    (settings.tagline ? `${settings.businessName} – ${settings.tagline}` : settings.businessName);
  const description = settings.seoDescription || home.heroSubheading;

  return {
    metadataBase: new URL(baseUrl),
    title,
    description,
    alternates: {
      canonical: "/",
    },
    openGraph: {
      type: "website",
      locale: "ro_RO",
      url: baseUrl,
      siteName: settings.businessName,
      title,
      description,
      images: [
        {
          url: home.heroImage.url,
          width: home.heroImage.width,
          height: home.heroImage.height,
          alt: home.heroImage.alt,
        },
      ],
    },
  };
}
