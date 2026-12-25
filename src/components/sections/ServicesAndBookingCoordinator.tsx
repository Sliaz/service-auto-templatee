"use client";

import { useState } from "react";
import { BookingSection } from "./BookingSection";
import { ServicesSection } from "./ServicesSection";
import type { HomePage, Service, SiteSettings } from "@/types/content";

interface ServicesAndBookingCoordinatorProps {
  settings: SiteSettings;
  home: HomePage;
  services: Service[];
}

export function ServicesAndBookingCoordinator({
  settings,
  home,
  services,
}: ServicesAndBookingCoordinatorProps) {
  const [selectedServiceId, setSelectedServiceId] = useState<string>(
    services[0]?.id ?? "",
  );

  const handleSelectServiceFromList = (service: Service) => {
    setSelectedServiceId(service.id);
    const target = document.getElementById("programare");
    if (target) {
      if (window.__lenis) {
        window.__lenis.scrollTo(target, {
          offset: -64,
          duration: 1.15,
          easing: (t) => 1 - (1 - t) ** 4,
        });
      } else {
        target.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }
  };

  return (
    <>
      <ServicesSection
        home={home}
        services={services}
        selectedServiceId={selectedServiceId}
        onSelectService={handleSelectServiceFromList}
      />

      <BookingSection
        settings={settings}
        home={home}
        services={services}
        selectedServiceId={selectedServiceId}
        onChangeService={setSelectedServiceId}
      />
    </>
  );
}
