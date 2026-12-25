"use client";

import { useEffect } from "react";
import Lenis from "lenis";

declare global {
  interface Window {
    __lenis?: Lenis;
  }
}

/**
 * Silky Lenis smooth scrolling across the entire page + anchor links.
 * Exposes `window.__lenis` so frame-locked UI elements (like the booking
 * summary column) update in the exact same frame as Lenis with zero Safari jitter.
 */
export function SmoothScrollProvider() {
  useEffect(() => {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    const lenis = new Lenis({
      lerp: 0.085,
      wheelMultiplier: 0.95,
      smoothWheel: true,
      syncTouch: false,
    });

    window.__lenis = lenis;

    let rafId = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      rafId = window.requestAnimationFrame(raf);
    };
    rafId = window.requestAnimationFrame(raf);

    const handleAnchorClick = (event: MouseEvent) => {
      const target = (event.target as HTMLElement | null)?.closest(
        "a[href^='#'], a[href^='/#']",
      );
      if (!target) return;
      const rawHref = target.getAttribute("href");
      if (!rawHref || rawHref === "#" || rawHref === "/#") return;
      if (rawHref.startsWith("/#") && window.location.pathname !== "/") return;

      const hash = rawHref.startsWith("/#") ? rawHref.slice(1) : rawHref;
      const destination = document.querySelector(hash);
      if (!destination) return;

      event.preventDefault();
      const targetEl = destination as HTMLElement;
      const scrollMarginTop =
        Number.parseFloat(window.getComputedStyle(targetEl).scrollMarginTop) || 0;
      const targetY =
        hash === "#hero"
          ? 0
          : Math.max(
              0,
              targetEl.getBoundingClientRect().top +
                window.scrollY -
                scrollMarginTop,
            );
      const distance = Math.abs(targetY - lenis.scroll);
      // Graceful, unhurried glide that scales smoothly with travel distance
      const duration = Math.min(1.85, Math.max(1.35, 1.15 + distance / 3600));

      lenis.scrollTo(hash === "#hero" ? 0 : targetEl, {
        offset: 0,
        duration,
        easing: (t) =>
          t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2,
        onComplete: () => {
          if (window.location.hash !== hash) {
            window.history.replaceState(null, "", hash);
          }
        },
      });
    };

    document.addEventListener("click", handleAnchorClick, true);

    return () => {
      document.removeEventListener("click", handleAnchorClick, true);
      window.cancelAnimationFrame(rafId);
      if (window.__lenis === lenis) {
        delete window.__lenis;
      }
      lenis.destroy();
    };
  }, []);

  return null;
}
