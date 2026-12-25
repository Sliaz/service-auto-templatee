import type { SiteContent, Weekday } from "@/types/content";
import { getGoogleMapsUrl } from "./maps";

const SCHEMA_DAY: Record<Weekday, string> = {
  mon: "https://schema.org/Monday",
  tue: "https://schema.org/Tuesday",
  wed: "https://schema.org/Wednesday",
  thu: "https://schema.org/Thursday",
  fri: "https://schema.org/Friday",
  sat: "https://schema.org/Saturday",
  sun: "https://schema.org/Sunday",
};

export function getSiteBaseUrl(): string {
  const raw = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (raw && /^https?:\/\//i.test(raw)) {
    return raw.replace(/\/+$/, "");
  }
  return "http://localhost:3000";
}

export function buildAutoRepairJsonLd(content: SiteContent): Record<string, unknown> {
  const { settings, home, services } = content;
  const baseUrl = getSiteBaseUrl();

  const imageUrl = home.heroImage.url.startsWith("http")
    ? home.heroImage.url
    : `${baseUrl}${home.heroImage.url}`;

  const openingHoursSpecification = settings.openingHours
    .filter((day) => !day.closed && day.open && day.close)
    .map((day) => ({
      "@type": "OpeningHoursSpecification",
      dayOfWeek: SCHEMA_DAY[day.day],
      opens: day.open,
      closes: day.close,
    }));

  return {
    "@context": "https://schema.org",
    "@type": "AutoRepair",
    name: settings.tagline
      ? `${settings.businessName} – ${settings.tagline}`
      : settings.businessName,
    url: baseUrl,
    image: imageUrl,
    telephone: settings.phone,
    ...(settings.email ? { email: settings.email } : {}),
    address: {
      "@type": "PostalAddress",
      streetAddress: settings.address.street,
      addressLocality: settings.address.city,
      ...(settings.address.postalCode ? { postalCode: settings.address.postalCode } : {}),
      addressCountry: "RO",
    },
    geo: {
      "@type": "GeoCoordinates",
      latitude: settings.address.lat,
      longitude: settings.address.lng,
    },
    hasMap: getGoogleMapsUrl(settings.address),
    openingHoursSpecification,
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: "Servicii auto",
      itemListElement: services.map((service) => ({
        "@type": "Offer",
        itemOffered: {
          "@type": "Service",
          name: service.title,
          description: service.description,
        },
        ...(typeof service.priceFrom === "number"
          ? {
              priceSpecification: {
                "@type": "PriceSpecification",
                minPrice: service.priceFrom,
                priceCurrency: "RON",
              },
            }
          : {}),
      })),
    },
  };
}
