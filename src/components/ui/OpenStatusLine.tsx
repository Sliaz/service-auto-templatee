"use client";

import { useEffect, useState } from "react";
import { getOpenStatus, type OpenStatus } from "@/lib/booking/hours";
import type { OpeningHoursDay } from "@/types/content";

interface OpenStatusLineProps {
  openingHours: OpeningHoursDay[];
  variant?: "inverse" | "light";
}

export function OpenStatusLine({
  openingHours,
  variant = "light",
}: OpenStatusLineProps) {
  const [status, setStatus] = useState<OpenStatus | null>(null);

  useEffect(() => {
    const update = () => setStatus(getOpenStatus(openingHours));
    update();
    const timer = window.setInterval(update, 60_000);
    return () => window.clearInterval(timer);
  }, [openingHours]);

  const textColor = variant === "inverse" ? "text-inverse-ink" : "text-ink";
  const mutedColor = variant === "inverse" ? "text-inverse-ink/80" : "text-ink-muted";

  if (!status) {
    return (
      <div
        className={`inline-flex min-h-6 items-center gap-2 text-sm ${textColor}`}
        aria-live="polite"
      >
        <span
          aria-hidden="true"
          className="h-2.5 w-2.5 rounded-full bg-ink-muted/40"
        />
        <span className="font-semibold">Program azi</span>
      </div>
    );
  }

  const dotColor = status.isOpen ? "bg-emerald-500" : "bg-red-500";
  const ringColor = status.isOpen ? "bg-emerald-400/75" : "bg-red-400/75";

  return (
    <div
      className={`inline-flex min-h-6 flex-wrap items-center gap-x-2.5 gap-y-0.5 text-sm ${textColor}`}
      aria-live="polite"
    >
      <span
        aria-hidden="true"
        className="relative flex h-3 w-3 shrink-0 items-center justify-center"
      >
        <span
          className={`absolute inline-flex h-full w-full animate-ping rounded-full opacity-75 ${ringColor}`}
        />
        <span
          className={`status-dot-blink relative inline-flex h-2.5 w-2.5 rounded-full ${dotColor}`}
        />
      </span>
      <span className="font-semibold">{status.headline}</span>
      <span
        aria-hidden="true"
        className={mutedColor}
      >
        ·
      </span>
      <span className={`tabular-data text-xs sm:text-sm ${mutedColor}`}>
        {status.detail}
      </span>
    </div>
  );
}
