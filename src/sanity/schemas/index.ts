import type { SchemaTypeDefinition } from "sanity";
import { booking, homePage, service, siteSettings } from "./documents";
import { address, faqItem, imageWithAlt, legalInfo, openingHoursDay, reviewItem, theme } from "./objects";

export const SINGLETON_TYPES = ["siteSettings", "homePage"] as const;

export const schemaTypes: SchemaTypeDefinition[] = [
  siteSettings,
  homePage,
  service,
  booking,
  address,
  openingHoursDay,
  theme,
  imageWithAlt,
  faqItem,
  legalInfo,
  reviewItem,
];
