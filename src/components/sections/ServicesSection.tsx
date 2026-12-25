"use client";

import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/Button";
import type { HomePage, Service } from "@/types/content";

interface ServicesSectionProps {
  home: HomePage;
  services: Service[];
  selectedServiceId: string;
  onSelectService: (service: Service) => void;
}

function ServiceRow({
  service,
  selected,
  onSelect,
}: {
  service: Service;
  selected: boolean;
  onSelect: (service: Service) => void;
}) {
  const isQuote = service.bookingMode === "quote";

  return (
    <li
      className={`border-b border-line last:border-b-0 transition-colors duration-200 ${
        selected ? "bg-canvas/45" : "hover:bg-canvas/40"
      }`}
    >
      <div className="flex flex-col gap-4 px-5 py-6 sm:flex-row sm:items-center sm:justify-between sm:gap-6 sm:px-7">
        <div className="sm:max-w-xl">
          <h3 className="font-display text-lg font-bold tracking-tight text-ink sm:text-xl">
            {service.title}
          </h3>
          <p className="mt-1 text-sm leading-relaxed text-ink-muted">
            {service.description}
          </p>
          {service.priceNote ? (
            <p className="mt-1.5 text-xs text-ink-muted/85">
              {service.priceNote}
            </p>
          ) : null}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 sm:flex-nowrap sm:justify-end">
          <div className="flex items-baseline gap-4 sm:flex-col sm:items-end sm:gap-1">
            {typeof service.priceFrom === "number" ? (
              <span className="tabular-data text-base font-semibold text-ink sm:text-lg">
                de la {service.priceFrom} lei
              </span>
            ) : (
              <span className="text-sm font-semibold text-ink">
                Estimare telefonică
              </span>
            )}
            {!isQuote ? (
              <span className="tabular-data text-xs text-ink-muted">
                ~{service.durationMinutes} min
              </span>
            ) : null}
          </div>

          <Button
            variant={selected ? "brand" : "outline"}
            size="md"
            onClick={() => onSelect(service)}
            aria-label={`${isQuote ? "Cere ofertă" : "Programează"} pentru ${service.title}`}
          >
            <span>{isQuote ? "Cere ofertă" : "Programează"}</span>
            <ArrowRight
              className="h-4 w-4 shrink-0 transition-transform duration-200 group-hover:translate-x-1"
              strokeWidth={2}
              aria-hidden="true"
            />
          </Button>
        </div>
      </div>
    </li>
  );
}

export function ServicesSection({
  home,
  services,
  selectedServiceId,
  onSelectService,
}: ServicesSectionProps) {
  const rapidServices = services.filter((item) => item.featured);
  const otherServices = services.filter((item) => !item.featured);

  return (
    <section
      id="servicii"
      className="relative z-10 scroll-mt-15 py-16 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="max-w-2xl">
          <h2 className="font-display text-4xl font-extrabold leading-[0.98] tracking-tight text-ink sm:text-5xl lg:text-6xl">
            {home.servicesHeading}
          </h2>
          {home.servicesIntro ? (
            <p className="mt-3 text-base leading-relaxed text-ink-muted sm:text-lg">
              {home.servicesIntro}
            </p>
          ) : null}
        </div>

        <ul className="mt-9 overflow-hidden rounded-lg border border-line bg-surface shadow-[0_1px_2px_rgba(14,17,22,0.04)]">
          {rapidServices.map((service) => (
            <ServiceRow
              key={service.id}
              service={service}
              selected={service.id === selectedServiceId}
              onSelect={onSelectService}
            />
          ))}
        </ul>

        {otherServices.length > 0 ? (
          <div className="mt-16">
            <h2 className="font-display text-3xl font-extrabold leading-[1.02] tracking-tight text-ink sm:text-4xl lg:text-5xl">
              {home.otherServicesHeading}
            </h2>

            <ul className="mt-7 overflow-hidden rounded-lg border border-line bg-surface shadow-[0_1px_2px_rgba(14,17,22,0.04)]">
              {otherServices.map((service) => (
                <ServiceRow
                  key={service.id}
                  service={service}
                  selected={service.id === selectedServiceId}
                  onSelect={onSelectService}
                />
              ))}
            </ul>
          </div>
        ) : null}
      </div>
    </section>
  );
}
