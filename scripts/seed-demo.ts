/**
 * Seeds the configured Sanity dataset with the Fara Cric demo content.
 * Run with:
 *   npx sanity exec scripts/seed-demo.ts --with-user-token
 */
import fs from "node:fs";
import path from "node:path";
import { getCliClient } from "sanity/cli";
import { demoSiteContent } from "../src/sanity/demo/fara-cric";

async function seed() {
  const client = getCliClient({ apiVersion: "2026-01-01" });
  const { settings, home, services } = demoSiteContent;

  const heroPath = path.resolve(process.cwd(), "public/demo/fara-cric-atelier.jpg");
  console.log("Uploading hero image:", heroPath);
  const heroAsset = await client.assets.upload("image", fs.createReadStream(heroPath), {
    filename: "fara-cric-atelier.jpg",
    contentType: "image/jpeg",
  });

  const tx = client.transaction();

  tx.createOrReplace({
    _id: "siteSettings",
    _type: "siteSettings",
    businessName: settings.businessName,
    tagline: settings.tagline,
    phone: settings.phone,
    whatsapp: settings.whatsapp,
    email: settings.email,
    address: settings.address,
    bays: settings.bays,
    slotStepMinutes: settings.slotStepMinutes,
    bookingDaysAhead: settings.bookingDaysAhead,
    openingHours: settings.openingHours.map((entry, idx) => ({
      _key: `day-${idx}-${entry.day}`,
      _type: "openingHoursDay",
      day: entry.day,
      closed: entry.closed,
      ...(entry.open ? { open: entry.open } : {}),
      ...(entry.close ? { close: entry.close } : {}),
    })),
    isDemo: settings.isDemo,
    ...(settings.legal ? { legal: settings.legal } : {}),
    theme: settings.theme,
    seoTitle: settings.seoTitle,
    seoDescription: settings.seoDescription,
  });

  tx.createOrReplace({
    _id: "homePage",
    _type: "homePage",
    heroHeading: home.heroHeading,
    heroSubheading: home.heroSubheading,
    heroImage: {
      _type: "imageWithAlt",
      alt: home.heroImage.alt,
      asset: {
        _type: "reference",
        _ref: heroAsset._id,
      },
    },
    primaryCtaLabel: home.primaryCtaLabel,
    callCtaLabel: home.callCtaLabel,
    servicesHeading: home.servicesHeading,
    servicesIntro: home.servicesIntro,
    otherServicesHeading: home.otherServicesHeading,
    bookingHeading: home.bookingHeading,
    bookingIntro: home.bookingIntro,
    reviewsHeading: home.reviewsHeading,
    reviewsRating: home.reviewsRating,
    reviewsCount: home.reviewsCount,
    ...(home.googleReviewsUrl ? { googleReviewsUrl: home.googleReviewsUrl } : {}),
    reviews: home.reviews.map((review, idx) => ({
      _key: `review-${idx}`,
      _type: "reviewItem",
      authorName: review.authorName,
      rating: review.rating,
      relativeTime: review.relativeTime,
      ...(review.serviceTag ? { serviceTag: review.serviceTag } : {}),
      text: review.text,
    })),
    locationHeading: home.locationHeading,
    faqHeading: home.faqHeading,
    faqs: home.faqs.map((faq, idx) => ({
      _key: `faq-${idx}`,
      _type: "faqItem",
      question: faq.question,
      answer: faq.answer,
    })),
  });

  services.forEach((service, idx) => {
    tx.createOrReplace({
      _id: `service-${service.slug}`,
      _type: "service",
      title: service.title,
      slug: { _type: "slug", current: service.slug },
      category: service.category,
      icon: service.icon,
      description: service.description,
      durationMinutes: service.durationMinutes,
      ...(typeof service.priceFrom === "number" ? { priceFrom: service.priceFrom } : {}),
      ...(service.priceNote ? { priceNote: service.priceNote } : {}),
      bookingMode: service.bookingMode,
      featured: service.featured,
      order: (idx + 1) * 10,
      active: true,
    });
  });

  await tx.commit();
  console.log(`Seeded siteSettings, homePage, and ${services.length} services into Sanity.`);
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
