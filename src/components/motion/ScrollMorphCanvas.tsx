"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

interface RGB {
  r: number;
  g: number;
  b: number;
}

function parseHexToRgb(hex: string, fallback: RGB): RGB {
  const clean = hex.trim().replace("#", "");
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) return fallback;
  const int = Number.parseInt(clean, 16);
  return {
    r: (int >> 16) & 255,
    g: (int >> 8) & 255,
    b: int & 255,
  };
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function smoothstep(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return c * c * (3 - 2 * c);
}

interface UnifiedStrand {
  thickness: number;
  /** Offset across the ribbon bundle in px (perpendicular to the ribbon flow) */
  bundleOffset: number;
  /** Small phase lag so strands move in unison like one cohesive ribbon */
  phaseLag: number;
  role: "canvas" | "sand" | "brand" | "brandDeep" | "ink";
  seamAlpha: number;
  bodyAlpha: number;
}

const STRANDS: UnifiedStrand[] = [
  // Opaque canvas-colored base band: seals the Hero photo seam, then gently fades away
  { thickness: 92, bundleOffset: 28, phaseLag: 0.0, role: "canvas", seamAlpha: 0.98, bodyAlpha: 0.0 },
  // 7 cohesive bands (thick, medium & fine hairlines) flowing together in unison
  { thickness: 38, bundleOffset: -42, phaseLag: 0.16, role: "sand", seamAlpha: 0.88, bodyAlpha: 0.62 },
  { thickness: 22, bundleOffset: -14, phaseLag: 0.06, role: "brand", seamAlpha: 0.84, bodyAlpha: 0.5 },
  { thickness: 13, bundleOffset: 10, phaseLag: 0.1, role: "brandDeep", seamAlpha: 0.66, bodyAlpha: 0.42 },
  { thickness: 10, bundleOffset: 28, phaseLag: 0.18, role: "ink", seamAlpha: 0.34, bodyAlpha: 0.24 },
  { thickness: 6, bundleOffset: -64, phaseLag: 0.24, role: "brand", seamAlpha: 0.72, bodyAlpha: 0.44 },
  { thickness: 3.5, bundleOffset: 46, phaseLag: 0.28, role: "ink", seamAlpha: 0.38, bodyAlpha: 0.28 },
  { thickness: 2.5, bundleOffset: 0, phaseLag: 0.03, role: "sand", seamAlpha: 0.78, bodyAlpha: 0.52 },
];

/**
 * Horizontal anchor (0..1 of viewport width) guiding the eye along each section's
 * natural reading column as the user scrolls down the page.
 */
function readingAnchorX(scrollP: number): number {
  const waypoints = [
    { p: 0.0, x: 0.18 },
    { p: 0.28, x: 0.13 },
    { p: 0.54, x: 0.22 },
    { p: 0.78, x: 0.78 },
    { p: 1.0, x: 0.18 },
  ];

  const clamped = Math.max(0, Math.min(1, scrollP));
  for (let i = 0; i < waypoints.length - 1; i += 1) {
    const a = waypoints[i];
    const b = waypoints[i + 1];
    if (clamped >= a.p && clamped <= b.p) {
      const local = smoothstep((clamped - a.p) / (b.p - a.p));
      return lerp(a.x, b.x, local);
    }
  }
  return 0.18;
}

/**
 * Unified serpentine guide ribbons with mathematically guaranteed off-screen endpoints:
 * Uses a continuous axis rotation (`0` horizontal across `#hero`'s bottom edge ->
 * `PI/2` vertical along the reading path) with half-length `0.85 * viewport diagonal`
 * so endpoints NEVER enter the viewport at any point during the transition or scroll.
 */
export function ScrollMorphCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pathname = usePathname();
  const pathnameRef = useRef(pathname);
  const onRouteChangeRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    pathnameRef.current = pathname;
    const rafId = window.requestAnimationFrame(() => {
      onRouteChangeRef.current?.();
    });
    return () => window.cancelAnimationFrame(rafId);
  }, [pathname]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let width = 0;
    let height = 0;
    let allocatedWidth = 0;
    let allocatedHeight = 0;
    let dpr = 1;
    let isMobileMode = false;
    let maxScroll = 1;
    let hasHero = false;
    let heroBottomDoc = -200;
    let seamCanvas: HTMLCanvasElement | null = null;
    let seamCtx: CanvasRenderingContext2D | null = null;
    let seamHasDrawing = false;
    let fixedHasDrawing = false;
    const SEAM_CANVAS_HEIGHT = 192;
    const SEAM_CENTER_Y = SEAM_CANVAS_HEIGHT / 2;
    let canvasRgb: RGB = { r: 244, g: 242, b: 236 };
    let brandRgb: RGB = { r: 200, g: 62, b: 11 };
    let inkRgb: RGB = { r: 14, g: 17, b: 22 };

    const readThemeColors = () => {
      const target = canvas.parentElement ?? document.documentElement;
      const styles = window.getComputedStyle(target);
      canvasRgb = parseHexToRgb(styles.getPropertyValue("--color-canvas"), canvasRgb);
      brandRgb = parseHexToRgb(styles.getPropertyValue("--color-brand"), brandRgb);
      inkRgb = parseHexToRgb(styles.getPropertyValue("--color-ink"), inkRgb);
    };

    const syncSeamCanvas = () => {
      if (!isMobileMode || !hasHero) {
        seamCanvas = null;
        seamCtx = null;
        seamHasDrawing = false;
        return;
      }

      const el = document.getElementById("hero-seam-canvas");
      if (!(el instanceof HTMLCanvasElement)) {
        seamCanvas = null;
        seamCtx = null;
        seamHasDrawing = false;
        return;
      }

      seamCanvas = el;
      seamCtx = el.getContext("2d");
      if (!seamCtx) return;

      const targetW = Math.round(width * dpr);
      const targetH = Math.round(SEAM_CANVAS_HEIGHT * dpr);
      if (el.width !== targetW || el.height !== targetH) {
        el.width = targetW;
        el.height = targetH;
      }
      seamCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const measureLayout = () => {
      maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      if (pathnameRef.current !== "/") {
        hasHero = false;
        heroBottomDoc = -200;
        syncSeamCanvas();
        return;
      }

      const foundHero = document.getElementById("hero");
      const heroRect = foundHero?.getBoundingClientRect();
      // Guard against hidden preserved routes (e.g. React <Activity> / display:none)
      // whose bounding rect collapses to 0 and would otherwise set heroBottomDoc = scrollY.
      if (foundHero && heroRect && heroRect.height > 0 && heroRect.width > 0) {
        hasHero = true;
        heroBottomDoc = heroRect.bottom + window.scrollY;
      } else {
        hasHero = false;
        heroBottomDoc = -200;
      }
      syncSeamCanvas();
    };

    let smoothDetach = 1;
    let smoothScroll = 0;
    let rafId = 0;

    const colorForRole = (role: UnifiedStrand["role"], alpha: number): string => {
      switch (role) {
        case "canvas":
          return `rgba(${canvasRgb.r}, ${canvasRgb.g}, ${canvasRgb.b}, ${alpha})`;
        case "sand":
          return `rgba(${Math.max(0, canvasRgb.r - 20)}, ${Math.max(0, canvasRgb.g - 23)}, ${Math.max(0, canvasRgb.b - 28)}, ${alpha})`;
        case "brand":
          return `rgba(${brandRgb.r}, ${brandRgb.g}, ${brandRgb.b}, ${alpha})`;
        case "brandDeep":
          return `rgba(${Math.round(brandRgb.r * 0.72)}, ${Math.round(brandRgb.g * 0.72)}, ${Math.round(brandRgb.b * 0.72)}, ${alpha})`;
        case "ink":
        default:
          return `rgba(${inkRgb.r}, ${inkRgb.g}, ${inkRgb.b}, ${alpha})`;
      }
    };

    const computeTargetDetach = (heroBottom: number) =>
      isMobileMode
        ? smoothstep((10 - heroBottom) / 340)
        : smoothstep((110 - heroBottom) / 350);

    const renderFrame = (timeMs: number) => {
      const scrollY = isMobileMode
        ? window.scrollY
        : window.__lenis
          ? window.__lenis.scroll
          : window.scrollY;

      const heroBottom = hasHero ? heroBottomDoc - scrollY : -200;

      const rawScroll = Math.max(0, Math.min(1, scrollY / maxScroll));
      if (prefersReduced || isMobileMode) {
        smoothScroll = rawScroll;
      } else {
        smoothScroll += (rawScroll - smoothScroll) * 0.08;
      }

      // Single unified smooth transition between Hero seam and vertical reading column.
      // On mobile (< 768px), detach begins only once the hero photo edge reaches the very top
      // (since the mobile header auto-hides on scroll down) and tracks scroll 1:1 with zero lag.
      if (!hasHero) {
        smoothDetach = 1;
      } else {
        const targetDetach = computeTargetDetach(heroBottom);
        if (prefersReduced || isMobileMode) {
          smoothDetach = targetDetach;
        } else {
          const detachLerp = targetDetach < smoothDetach ? 0.14 : 0.085;
          smoothDetach += (targetDetach - smoothDetach) * detachLerp;
        }
      }

      const t = prefersReduced ? 0 : timeMs * 0.00042;
      const p = smoothScroll;
      const detach = smoothDetach;
      const detachEase = detach * detach;

      const isMobile = width < 640;
      const segments = isMobileMode ? 64 : 96;
      const scaleW = isMobile ? 0.68 : 1;
      const margin = 160;
      const farRadius = Math.hypot(width, height) * 1.15;

      // On mobile while the hero photo bottom edge is on screen (heroBottom > 10),
      // render the exact same horizontal ribbon into the compositor-locked in-flow
      // #hero-seam-canvas so iOS/Android touch scrolling has 0ms/0px lag against the photo.
      const useInFlowSeam =
        isMobileMode && hasHero && heroBottom > 10 && seamCtx !== null && seamCanvas !== null;

      let targetCtx: CanvasRenderingContext2D;
      let seamY: number;

      if (useInFlowSeam && seamCtx) {
        if (fixedHasDrawing) {
          ctx.clearRect(0, 0, allocatedWidth, allocatedHeight);
          fixedHasDrawing = false;
        }
        seamCtx.clearRect(0, 0, width, SEAM_CANVAS_HEIGHT);
        seamHasDrawing = true;
        targetCtx = seamCtx;
        seamY = SEAM_CENTER_Y;
      } else {
        if (seamHasDrawing && seamCtx) {
          seamCtx.clearRect(0, 0, width, SEAM_CANVAS_HEIGHT);
          seamHasDrawing = false;
        }
        ctx.clearRect(0, 0, allocatedWidth, allocatedHeight);
        fixedHasDrawing = true;
        targetCtx = ctx;
        seamY = hasHero ? Math.max(-margin, heroBottom) : -margin;
      }

      // Single smooth quadratic Bezier (P0 -> P1 -> P2) driven by one unified `detach`:
      // - While Hero is visible (detach near 0), P0 stays pinned on the right at (width + margin, seamY).
      // - As Hero scrolls off top (detach -> 1), P0/P1/P2 settle together in one fluid motion
      //   into the vertical reading column — no second sideways sweep later in the page.
      const anchorX = width * readingAnchorX(p);

      const p0x = lerp(width + margin, anchorX, detachEase);
      const p0y = seamY;

      const p1x = lerp(width * 0.5, anchorX, detach);
      const p1y = lerp(seamY, height * 0.45, detachEase);

      const swingAngle = lerp(Math.PI, Math.PI * 0.5, detach);
      const p2x = p1x + Math.cos(swingAngle) * farRadius;
      const p2y = p1y + Math.sin(swingAngle) * farRadius;

      const waveAmp = lerp(12 * scaleW, Math.min(width * 0.085, 105) * scaleW, detach);
      const waveFreq = lerp(2.2, 1.85, detach);
      const travelPhase = p * 3.0 + t;

      for (let i = 0; i < STRANDS.length; i += 1) {
        const s = STRANDS[i];
        const bodyAlpha = isMobile ? s.bodyAlpha * 0.45 : s.bodyAlpha;
        const seamAlpha = isMobileMode && s.role === "canvas" ? 1 : s.seamAlpha;
        const alpha = lerp(seamAlpha, bodyAlpha, detach);
        if (alpha <= 0.015) continue;

        const strandThickness =
          isMobileMode && s.role === "canvas" ? 120 : s.thickness;
        const strandOffset =
          isMobileMode && s.role === "canvas" ? 24 : s.bundleOffset;

        targetCtx.beginPath();

        for (let step = 0; step <= segments; step += 1) {
          const u = step / segments; // 0 (right / top) .. 1 (left / bottom)
          const mt = 1 - u;

          const bx = mt * mt * p0x + 2 * mt * u * p1x + u * u * p2x;
          const by = mt * mt * p0y + 2 * mt * u * p1y + u * u * p2y;

          const tx = 2 * mt * (p1x - p0x) + 2 * u * (p2x - p1x);
          const ty = 2 * mt * (p1y - p0y) + 2 * u * (p2y - p1y);
          const tLen = Math.hypot(tx, ty) || 1;

          // At detach=0 (tangent = (-1, 0)), normal = (0, +1) matching original band order
          const normX = ty / tLen;
          const normY = -tx / tLen;

          const wave =
            Math.sin(u * Math.PI * waveFreq * 2 - travelPhase - s.phaseLag) * waveAmp +
            Math.cos(u * Math.PI * waveFreq * 3.2 - t * 0.7 - s.phaseLag) * (waveAmp * 0.25);

          const perp = strandOffset * scaleW + wave;

          const x = bx + normX * perp;
          const y = by + normY * perp;

          if (step === 0) {
            targetCtx.moveTo(x, y);
          } else {
            targetCtx.lineTo(x, y);
          }
        }

        targetCtx.lineWidth = strandThickness * scaleW;
        targetCtx.lineCap = "butt";
        targetCtx.lineJoin = "round";
        targetCtx.strokeStyle = colorForRole(s.role, alpha);
        targetCtx.stroke();
      }
    };

    let initialized = false;

    const resize = () => {
      const nextWidth = window.innerWidth;
      const nextHeight = window.innerHeight;
      const nextMobile = nextWidth < 768;
      const nextDpr = Math.min(window.devicePixelRatio || 1, nextMobile ? 2 : 3);
      // On mobile, pre-allocate full screen height so address-bar collapse/expand
      // during scroll never reallocates or flashes the canvas bitmap mid-scroll.
      const targetAllocHeight = nextMobile
        ? Math.max(nextHeight, window.screen.height || nextHeight)
        : nextHeight;

      const needsRealloc =
        !initialized ||
        nextWidth !== allocatedWidth ||
        nextDpr !== dpr ||
        (!nextMobile && nextHeight !== allocatedHeight) ||
        (nextMobile && targetAllocHeight > allocatedHeight);

      width = nextWidth;
      height = nextHeight;
      isMobileMode = nextMobile;
      dpr = nextDpr;

      if (needsRealloc) {
        allocatedWidth = nextWidth;
        allocatedHeight = targetAllocHeight;
        canvas.width = Math.round(allocatedWidth * dpr);
        canvas.height = Math.round(allocatedHeight * dpr);
        canvas.style.width = `${allocatedWidth}px`;
        canvas.style.height = `${allocatedHeight}px`;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        readThemeColors();
      }

      measureLayout();
      if (initialized && needsRealloc) {
        renderFrame(prefersReduced ? 0 : performance.now());
      }
    };

    resize();
    const initialScrollY = window.scrollY;
    smoothScroll = Math.max(0, Math.min(1, initialScrollY / maxScroll));
    smoothDetach = hasHero
      ? computeTargetDetach(heroBottomDoc - initialScrollY)
      : 1;
    initialized = true;
    renderFrame(prefersReduced ? 0 : performance.now());

    window.addEventListener("resize", resize);
    const resizeObserver = new ResizeObserver(measureLayout);
    resizeObserver.observe(document.body);

    onRouteChangeRef.current = () => {
      measureLayout();
      const scrollY = isMobileMode
        ? window.scrollY
        : window.__lenis
          ? window.__lenis.scroll
          : window.scrollY;
      smoothDetach = hasHero
        ? computeTargetDetach(heroBottomDoc - scrollY)
        : 1;
      if (prefersReduced) {
        renderFrame(0);
      }
    };

    if (prefersReduced) {
      renderFrame(0);
      const onStaticScroll = () => renderFrame(0);
      window.addEventListener("scroll", onStaticScroll, { passive: true });
      return () => {
        onRouteChangeRef.current = null;
        resizeObserver.disconnect();
        window.removeEventListener("resize", resize);
        window.removeEventListener("scroll", onStaticScroll);
      };
    }

    const loop = (timeMs: number) => {
      if (!document.hidden) {
        renderFrame(timeMs);
      }
      rafId = window.requestAnimationFrame(loop);
    };

    rafId = window.requestAnimationFrame(loop);

    return () => {
      onRouteChangeRef.current = null;
      resizeObserver.disconnect();
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[5]"
    />
  );
}
