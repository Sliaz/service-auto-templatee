import { Plus } from "lucide-react";
import type { HomePage } from "@/types/content";

interface FaqSectionProps {
  home: HomePage;
}

export function FaqSection({ home }: FaqSectionProps) {
  if (home.faqs.length === 0) return null;

  return (
    <section
      id="intrebari"
      className="relative z-10 scroll-mt-20 border-t border-line py-16 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <h2 className="font-display text-4xl font-extrabold leading-[0.98] tracking-tight text-ink sm:text-5xl lg:text-[3.25rem]">
              {home.faqHeading}
            </h2>
          </div>

          <div className="divide-y divide-line overflow-hidden rounded-lg border border-line bg-surface shadow-[0_1px_2px_rgba(14,17,22,0.04)] lg:col-span-8">
            {home.faqs.map((item) => (
              <details
                key={item.question}
                className="group"
              >
                <summary className="flex min-h-15 cursor-pointer list-none items-center justify-between gap-4 px-6 py-4 text-base font-bold text-ink transition-colors duration-200 hover:bg-canvas/55 [&::-webkit-details-marker]:hidden">
                  <span>{item.question}</span>
                  <Plus
                    className="h-5 w-5 shrink-0 text-ink-muted transition-transform duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] group-open:rotate-45 group-open:text-brand"
                    strokeWidth={2}
                    aria-hidden="true"
                  />
                </summary>
                <div className="px-6 pb-6 pt-1 text-sm leading-relaxed text-ink-muted sm:text-base">
                  {item.answer}
                </div>
              </details>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
