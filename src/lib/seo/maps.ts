import type { Address } from "@/types/content";

/**
 * Returns the business's real Google Maps place URL when configured in Sanity,
 * falling back to coordinate-based directions.
 */
export function getGoogleMapsUrl(address: Address): string {
  if (address.googleMapsUrl) {
    return address.googleMapsUrl;
  }
  return `https://www.google.com/maps/dir/?api=1&destination=${address.lat},${address.lng}`;
}
