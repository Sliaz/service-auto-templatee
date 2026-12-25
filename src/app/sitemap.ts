import type { MetadataRoute } from "next";
import { getSiteBaseUrl } from "@/lib/seo/json-ld";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = getSiteBaseUrl();
  return [
    {
      url: baseUrl,
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: `${baseUrl}/termeni-si-conditii`,
      changeFrequency: "yearly",
      priority: 0.3,
    },
    {
      url: `${baseUrl}/politica-de-confidentialitate`,
      changeFrequency: "yearly",
      priority: 0.3,
    },
  ];
}
