"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Star } from "lucide-react";
import { getGoogleMapsUrl } from "@/lib/seo/maps";
import type { HomePage, Review, SiteSettings } from "@/types/content";

interface ReviewsSectionProps {
  settings: SiteSettings;
  home: HomePage;
}

const AUTO_SCROLL_PX_PER_SEC = 40;

function GoogleMark() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-4 w-4 shrink-0"
      aria-hidden="true"
    >
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.54-.2-2.27H12v4.3h6.45a5.52 5.52 0 0 1-2.39 3.62v3h3.87c2.26-2.08 3.56-5.15 3.56-8.65Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.96-1.07 7.95-2.91l-3.87-3c-1.07.72-2.45 1.15-4.08 1.15-3.14 0-5.8-2.12-6.75-4.97H1.25v3.1A12 12 0 0 0 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.25 14.27a7.2 7.2 0 0 1 0-4.54v-3.1H1.25a12 12 0 0 0 0 10.74l4-3.1Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.76c1.76 0 3.34.61 4.58 1.8l3.44-3.44C17.95 1.19 15.23 0 12 0A12 12 0 0 0 1.25 6.63l4 3.1C6.2 6.88 8.86 4.76 12 4.76Z"
      />
    </svg>
  );
}

function StarRow({ rating }: { rating: number }) {
  return (
    <div
      className="flex items-center gap-0.5 text-amber-500"
      aria-label={`${rating} din 5 stele`}
    >
      {Array.from({ length: 5 }, (_, index) => {
        const filled = index < rating;
        return (
          <Star
            key={index}
            className={`h-3.5 w-3.5 ${filled ? "fill-current" : "text-line"}`}
            strokeWidth={1.75}
            aria-hidden="true"
          />
        );
      })}
    </div>
  );
}

function ReviewCard({ review }: { review: Review }) {
  return (
    <article className="flex w-[310px] shrink-0 flex-col justify-between rounded-lg border border-line bg-surface p-6 shadow-[0_1px_2px_rgba(14,17,22,0.04)] select-none sm:w-[368px]">
      <div>
        <div className="flex items-center justify-between gap-3">
          <StarRow rating={review.rating} />
          <span className="text-xs text-ink-muted">{review.relativeTime}</span>
        </div>

        <p className="mt-4 text-sm leading-relaxed text-ink">
          „{review.text}”
        </p>
      </div>

      <div className="mt-5 flex items-end justify-between gap-3 border-t border-line pt-4">
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-ink">
            {review.authorName}
          </p>
          {review.serviceTag ? (
            <p className="mt-0.5 truncate text-xs text-ink-muted">
              {review.serviceTag}
            </p>
          ) : null}
        </div>

        <span className="inline-flex shrink-0 items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-ink-muted">
          <GoogleMark />
          <span>Maps</span>
        </span>
      </div>
    </article>
  );
}

export function ReviewsSection({ settings, home }: ReviewsSectionProps) {
  const viewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const primaryGroupRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  const stateRef = useRef({
    currentOffset: 0,
    targetOffset: 0,
    halfWidth: 0,
    hovered: false,
    dragging: false,
    dragLastX: 0,
    dragVelocity: 0,
    dragLastTime: 0,
    touchActive: false,
    touchLastX: 0,
    touchStartX: 0,
    touchStartY: 0,
    touchVelocity: 0,
    touchLastTime: 0,
    touchAxis: null as "x" | "y" | null,
    manualPauseUntil: 0,
  });

  useEffect(() => {
    const viewport = viewportRef.current;
    const track = trackRef.current;
    const primaryGroup = primaryGroupRef.current;
    if (!viewport || !track || !primaryGroup) return;

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const renderTransform = () => {
      const s = stateRef.current;
      if (s.halfWidth <= 0) return;
      const wrapped = ((s.currentOffset % s.halfWidth) + s.halfWidth) % s.halfWidth;
      track.style.transform = `translate3d(${-wrapped}px, 0, 0)`;
    };

    const measure = () => {
      stateRef.current.halfWidth = primaryGroup.offsetWidth;
      renderTransform();
    };

    measure();
    const resizeObserver = new ResizeObserver(measure);
    resizeObserver.observe(primaryGroup);

    const handleWheel = (event: WheelEvent) => {
      if (Math.abs(event.deltaX) > Math.abs(event.deltaY) && Math.abs(event.deltaX) > 0) {
        event.preventDefault();
        stateRef.current.targetOffset += event.deltaX * 1.15;
        stateRef.current.manualPauseUntil = performance.now() + 900;
      }
    };

    viewport.addEventListener("wheel", handleWheel, { passive: false });

    let rafId = 0;
    let lastTime = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const s = stateRef.current;
      const isPaused =
        prefersReduced ||
        document.hidden ||
        s.hovered ||
        s.dragging ||
        s.touchActive ||
        now < s.manualPauseUntil;

      if (!isPaused && s.halfWidth > 0) {
        s.targetOffset += AUTO_SCROLL_PX_PER_SEC * dt;
      }

      // Silky exponential smoothing for both manual horizontal scroll and auto-scroll
      const smoothing = prefersReduced ? 1 : 1 - Math.exp(-9.5 * dt);
      s.currentOffset += (s.targetOffset - s.currentOffset) * smoothing;

      // Re-center unbounded offsets periodically without disturbing the lerp delta
      if (s.halfWidth > 0 && Math.abs(s.currentOffset) > s.halfWidth * 4) {
        const shift = Math.trunc(s.currentOffset / s.halfWidth) * s.halfWidth;
        s.currentOffset -= shift;
        s.targetOffset -= shift;
      }

      renderTransform();
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      viewport.removeEventListener("wheel", handleWheel);
    };
  }, [home.reviews.length]);

  if (home.reviews.length === 0) return null;

  const googleMapsUrl =
    home.googleReviewsUrl || getGoogleMapsUrl(settings.address);

  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === "touch") return;
    const viewport = viewportRef.current;
    if (!viewport) return;
    viewport.setPointerCapture(event.pointerId);
    const s = stateRef.current;
    s.dragging = true;
    s.dragLastX = event.clientX;
    s.dragLastTime = performance.now();
    s.dragVelocity = 0;
    s.targetOffset = s.currentOffset;
    setIsDragging(true);
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const s = stateRef.current;
    if (!s.dragging) return;
    const now = performance.now();
    const dx = event.clientX - s.dragLastX;
    const dt = Math.max(1, now - s.dragLastTime);
    s.dragVelocity = (-dx / dt) * 1000;
    s.targetOffset -= dx;
    s.dragLastX = event.clientX;
    s.dragLastTime = now;
  };

  const endDrag = (event: React.PointerEvent<HTMLDivElement>) => {
    const s = stateRef.current;
    if (!s.dragging) return;
    const viewport = viewportRef.current;
    if (viewport && viewport.hasPointerCapture(event.pointerId)) {
      viewport.releasePointerCapture(event.pointerId);
    }
    s.dragging = false;
    // Apply smooth throw momentum on release
    s.targetOffset += Math.max(-600, Math.min(600, s.dragVelocity * 0.22));
    s.dragVelocity = 0;
    s.manualPauseUntil = performance.now() + 900;
    setIsDragging(false);
  };

  const handleTouchStart = (event: React.TouchEvent<HTMLDivElement>) => {
    const touch = event.touches[0];
    if (!touch) return;
    const s = stateRef.current;
    s.touchActive = true;
    s.touchAxis = null;
    s.touchStartX = touch.clientX;
    s.touchStartY = touch.clientY;
    s.touchLastX = touch.clientX;
    s.touchLastTime = performance.now();
    s.touchVelocity = 0;
    s.targetOffset = s.currentOffset;
  };

  const handleTouchMove = (event: React.TouchEvent<HTMLDivElement>) => {
    const touch = event.touches[0];
    if (!touch) return;
    const s = stateRef.current;
    if (!s.touchActive) return;

    const totalDx = touch.clientX - s.touchStartX;
    const totalDy = touch.clientY - s.touchStartY;

    if (!s.touchAxis && (Math.abs(totalDx) > 6 || Math.abs(totalDy) > 6)) {
      s.touchAxis = Math.abs(totalDx) >= Math.abs(totalDy) ? "x" : "y";
    }

    if (s.touchAxis === "x") {
      const now = performance.now();
      const dx = touch.clientX - s.touchLastX;
      const dt = Math.max(1, now - s.touchLastTime);
      s.touchVelocity = (-dx / dt) * 1000;
      s.targetOffset -= dx;
      s.touchLastX = touch.clientX;
      s.touchLastTime = now;
    }
  };

  const handleTouchEnd = () => {
    const s = stateRef.current;
    if (s.touchAxis === "x") {
      s.targetOffset += Math.max(-600, Math.min(600, s.touchVelocity * 0.22));
    }
    s.touchActive = false;
    s.touchAxis = null;
    s.touchVelocity = 0;
    s.manualPauseUntil = performance.now() + 900;
  };

  return (
    <section
      id="recenzii"
      className="relative z-10 scroll-mt-15 border-t border-line py-16 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="font-display text-4xl font-extrabold leading-[0.98] tracking-tight text-ink sm:text-5xl lg:text-6xl">
              {home.reviewsHeading}
            </h2>

            <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-2 text-sm text-ink-muted">
              <span className="inline-flex items-center gap-2 font-semibold text-ink">
                <GoogleMark />
                <span className="tabular-data text-base font-bold">
                  {home.reviewsRating.toFixed(1)}
                </span>
              </span>
              <StarRow rating={Math.round(home.reviewsRating)} />
              {home.reviewsCount > 0 ? (
                <span className="tabular-data">
                  din {home.reviewsCount} recenzii pe Google Maps
                </span>
              ) : (
                <span>Google Maps</span>
              )}
            </div>
          </div>

          <a
            href={googleMapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="group inline-flex min-h-11 items-center gap-1.5 self-start text-sm font-semibold text-ink transition-colors hover:text-brand sm:self-end"
          >
            <span>Vezi pe Google Maps</span>
            <ArrowUpRight
              className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              strokeWidth={2}
              aria-hidden="true"
            />
          </a>
        </div>
      </div>

      <div
        ref={viewportRef}
        aria-label="Recenzii clienți de pe Google Maps — glisează orizontal pentru mai multe"
        onMouseEnter={() => {
          stateRef.current.hovered = true;
        }}
        onMouseLeave={() => {
          stateRef.current.hovered = false;
        }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onTouchCancel={handleTouchEnd}
        className={`reviews-marquee mt-9 overflow-hidden touch-pan-y py-1 ${
          isDragging ? "cursor-grabbing" : "cursor-grab"
        }`}
      >
        <div
          ref={trackRef}
          className="flex w-max will-change-transform"
        >
          <div
            ref={primaryGroupRef}
            className="flex shrink-0 gap-5 pr-5"
          >
            {home.reviews.map((review, index) => (
              <ReviewCard
                key={`primary-${review.authorName}-${index}`}
                review={review}
              />
            ))}
          </div>

          <div
            className="flex shrink-0 gap-5 pr-5"
            aria-hidden="true"
          >
            {home.reviews.map((review, index) => (
              <ReviewCard
                key={`clone-${review.authorName}-${index}`}
                review={review}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
