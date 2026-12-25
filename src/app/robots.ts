import type { MetadataRoute } from "next";
import { getSiteBaseUrl } from "@/lib/seo/json-ld";

export default function robots(): MetadataRoute.Robots {
  const baseUrl = getSiteBaseUrl();
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/studio", "/api/", "/rezervare/"],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
