import { FaqSection } from "@/components/sections/FaqSection";
import { HeroSection } from "@/components/sections/HeroSection";
import { LocationSection } from "@/components/sections/LocationSection";
import { ReviewsSection } from "@/components/sections/ReviewsSection";
import { ServicesAndBookingCoordinator } from "@/components/sections/ServicesAndBookingCoordinator";
import { getSiteContent } from "@/sanity/lib/fetch";

export default async function HomePage() {
  const content = await getSiteContent();

  return (
    <>
      <HeroSection
        settings={content.settings}
        home={content.home}
      />

      <ServicesAndBookingCoordinator
        settings={content.settings}
        home={content.home}
        services={content.services}
      />

      <ReviewsSection
        settings={content.settings}
        home={content.home}
      />

      <LocationSection
        settings={content.settings}
        home={content.home}
      />

      <FaqSection home={content.home} />
    </>
  );
}
