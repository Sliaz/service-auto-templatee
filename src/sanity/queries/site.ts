import { defineQuery } from "next-sanity";

const imageProjection = /* groq */ `{
  "url": asset->url,
  "alt": coalesce(alt, ""),
  "width": asset->metadata.dimensions.width,
  "height": asset->metadata.dimensions.height
}`;

/**
 * Everything the public site needs in one round-trip.
 * Result is validated with `siteContentSchema` (src/types/content.ts).
 */
export const siteContentQuery = defineQuery(`{
  "settings": *[_id == "siteSettings"][0]{
    businessName,
    tagline,
    "logo": logo${imageProjection},
    phone,
    whatsapp,
    email,
    address,
    bays,
    slotStepMinutes,
    bookingDaysAhead,
    "openingHours": openingHours[]{ day, closed, open, close },
    isDemo,
    legal,
    theme,
    seoTitle,
    seoDescription
  },
  "home": *[_id == "homePage"][0]{
    heroHeading,
    heroSubheading,
    "heroImage": heroImage${imageProjection},
    primaryCtaLabel,
    callCtaLabel,
    servicesHeading,
    servicesIntro,
    otherServicesHeading,
    bookingHeading,
    bookingIntro,
    reviewsHeading,
    reviewsRating,
    reviewsCount,
    googleReviewsUrl,
    "reviews": reviews[]{ authorName, rating, relativeTime, serviceTag, text },
    locationHeading,
    faqHeading,
    "faqs": faqs[]{ question, answer }
  },
  "services": *[_type == "service" && active != false && !(_id in path("drafts.**"))] | order(order asc, title asc){
    "id": _id,
    title,
    "slug": slug.current,
    category,
    icon,
    description,
    durationMinutes,
    priceFrom,
    priceNote,
    bookingMode,
    featured
  }
}`);
