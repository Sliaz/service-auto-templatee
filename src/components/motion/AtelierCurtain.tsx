"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";

interface AtelierCurtainProps {
  businessName: string;
}

type CurtainPhase = "loading" | "lifting" | "gone";

const GAUGE_TICKS = [10, 20, 30, 40, 50, 60, 70, 80, 90] as const;

/**
 * Motorized garage-shutter reveal with a prominent automotive diagnostic gauge bar.
 * Remounts on every pathname change so legal pages and the homepage share the same
 * cohesive, precision-engineered entrance.
 */
function CurtainRun({ businessName }: AtelierCurtainProps) {
  const [phase, setPhase] = useState<CurtainPhase>("loading");
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) {
      const skip = window.setTimeout(() => setPhase("gone"), 0);
      return () => window.clearTimeout(skip);
    }

    const start = performance.now();
    const chargeDuration = 340;
    let rafId = 0;

    const tick = (now: number) => {
      const ratio = Math.min(1, (now - start) / chargeDuration);
      const eased = 1 - (1 - ratio) ** 3;
      setProgress(Math.round(eased * 100));
      if (ratio < 1) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    rafId = window.requestAnimationFrame(tick);

    const liftTimer = window.setTimeout(() => {
      setPhase("lifting");
    }, 380);

    const removeTimer = window.setTimeout(() => {
      setPhase("gone");
    }, 920);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(liftTimer);
      window.clearTimeout(removeTimer);
    };
  }, []);

  if (phase === "gone") return null;

  const isLifting = phase === "lifting";

  return (
    <div
      aria-hidden="true"
      data-surface="inverse"
      className={`fixed inset-0 z-[100] flex flex-col justify-between bg-inverse px-6 py-8 text-inverse-ink transition-transform duration-500 ease-[cubic-bezier(0.76,0,0.24,1)] sm:px-12 sm:py-10 ${
        isLifting ? "pointer-events-none" : ""
      }`}
      style={{
        transform: isLifting ? "translate3d(0, -104%, 0)" : "translate3d(0, 0, 0)",
        backgroundImage:
          "linear-gradient(to right, rgba(244, 242, 236, 0.03) 1px, transparent 1px), linear-gradient(to bottom, rgba(244, 242, 236, 0.03) 1px, transparent 1px)",
        backgroundSize: "48px 48px",
      }}
    >
      {/* Top hairline */}
      <div className="mx-auto flex w-full max-w-6xl items-center justify-end border-b border-inverse-ink/12 pb-4 text-xs text-inverse-ink/60">
        <span className="tabular-data font-semibold text-inverse-ink/80">
          {String(progress).padStart(2, "0")}%
        </span>
      </div>

      {/* Center brand wordmark + prominent automotive gauge bar */}
      <div
        className={`mx-auto flex w-full max-w-xl flex-col items-center text-center transition-all duration-300 ${
          isLifting ? "-translate-y-6 opacity-0" : "translate-y-0 opacity-100"
        }`}
      >
        <div className="flex items-center gap-3.5">
          <span className="h-3.5 w-3.5 shrink-0 rounded-full bg-brand sm:h-4 sm:w-4" />
          <p className="font-display text-4xl font-extrabold uppercase tracking-tight sm:text-6xl">
            {businessName}
          </p>
        </div>

        {/* Prominent automotive tachometer / diagnostic loading gauge */}
        <div className="mt-8 w-full sm:mt-10">
          <div className="mb-2.5 flex justify-end">
            <span className="tabular-data text-2xl font-bold leading-none text-inverse-ink sm:text-3xl">
              {String(progress).padStart(2, "0")}
              <span className="ml-0.5 text-sm font-semibold text-brand sm:text-base">
                %
              </span>
            </span>
          </div>

          <div
            className="relative h-5 w-full overflow-hidden rounded-sm border border-inverse-ink/25 bg-inverse-ink/[0.06] p-1 shadow-[inset_0_2px_6px_rgba(0,0,0,0.45)] sm:h-6"
          >
            {/* Active fill bar */}
            <div
              className="relative h-full rounded-[2px] bg-brand"
              style={{
                width: `${progress}%`,
                backgroundImage:
                  "linear-gradient(180deg, rgba(255, 255, 255, 0.24) 0%, rgba(255, 255, 255, 0) 48%, rgba(0, 0, 0, 0.22) 100%)",
                boxShadow:
                  "inset 0 1px 0 rgba(255, 255, 255, 0.32), inset 0 -1px 0 rgba(0, 0, 0, 0.28)",
              }}
            >
              {/* Crisp bright leading needle cap */}
              {progress > 0 ? (
                <span className="absolute inset-y-0 right-0 w-[3px] bg-inverse-ink" />
              ) : null}
            </div>

            {/* Precision gauge calibration dividers */}
            <div className="pointer-events-none absolute inset-1 flex">
              {GAUGE_TICKS.map((tick) => (
                <span
                  key={tick}
                  className="absolute inset-y-0 w-px bg-inverse/55"
                  style={{ left: `${tick}%` }}
                />
              ))}
            </div>
          </div>

          {/* Calibration scale beneath the gauge */}
          <div className="mt-2.5 flex items-center justify-between font-mono text-[10px] tracking-[0.14em] text-inverse-ink/45 tabular-data">
            <span>00</span>
            <span>25</span>
            <span>50</span>
            <span>75</span>
            <span>100</span>
          </div>
        </div>
      </div>

      {/* Bottom garage shutter sill rim */}
      <div className="mx-auto w-full max-w-6xl">
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-inverse-ink/12">
          <div
            className="h-full bg-brand"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>
    </div>
  );
}

export function AtelierCurtain({ businessName }: AtelierCurtainProps) {
  const pathname = usePathname();

  return (
    <CurtainRun
      key={pathname}
      businessName={businessName}
    />
  );
}
