import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { siteContentSchema, type SiteContent } from "@/types/content";
import { siteContentQuery } from "../queries/site";
import { demoSiteContent } from "../demo/fara-cric";
import { sanityClient } from "./client";

export const SANITY_CACHE_TAG = "sanity";

/**
 * Loads all public site content. Cached until the Sanity webhook
 * (`/api/revalidate`) invalidates the `sanity` tag.
 *
 * Falls back to the bundled demo content only when Sanity is not configured or
 * the singletons have not been created yet. Invalid content throws so a broken
 * CMS entry is caught at build time instead of rendering a half-empty page.
 */
export async function getSiteContent(): Promise<SiteContent> {
  "use cache";
  cacheTag(SANITY_CACHE_TAG);
  cacheLife("max");

  if (!sanityClient) return demoSiteContent;

  const raw: unknown = await sanityClient.fetch(siteContentQuery);
  const isEmpty =
    typeof raw === "object" &&
    raw !== null &&
    "settings" in raw &&
    "home" in raw &&
    (raw.settings === null || raw.home === null);

  if (isEmpty) {
    console.warn("[sanity] siteSettings/homePage missing; rendering demo content. Run `npm run seed`.");
    return demoSiteContent;
  }

  const parsed = siteContentSchema.safeParse(raw);
  if (!parsed.success) {
    throw new Error(`[sanity] Invalid site content: ${parsed.error.message}`);
  }

  const isPlaceholderAddress =
    parsed.data.settings.address.street.trim().toLowerCase() === "str. exemplului nr. 12";

  const resolvedAddress = isPlaceholderAddress
    ? demoSiteContent.settings.address
    : parsed.data.settings.address.googleMapsUrl
      ? parsed.data.settings.address
      : {
          ...parsed.data.settings.address,
          googleMapsUrl: demoSiteContent.settings.address.googleMapsUrl,
        };

  const settings = {
    ...parsed.data.settings,
    address: resolvedAddress,
  };

  // Fallback to bundled demo reviews until reviews are populated in Sanity Studio
  if (parsed.data.home.reviews.length === 0) {
    return {
      ...parsed.data,
      settings,
      home: {
        ...parsed.data.home,
        googleReviewsUrl:
          parsed.data.home.googleReviewsUrl ?? settings.address.googleMapsUrl,
        reviews: demoSiteContent.home.reviews,
        reviewsRating:
          parsed.data.home.reviewsCount > 0
            ? parsed.data.home.reviewsRating
            : demoSiteContent.home.reviewsRating,
        reviewsCount:
          parsed.data.home.reviewsCount > 0
            ? parsed.data.home.reviewsCount
            : demoSiteContent.home.reviewsCount,
      },
    };
  }

  return {
    ...parsed.data,
    settings,
    home: {
      ...parsed.data.home,
      googleReviewsUrl:
        parsed.data.home.googleReviewsUrl ?? settings.address.googleMapsUrl,
    },
  };
}
