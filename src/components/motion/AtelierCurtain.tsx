"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { AtelierCurtainView } from "./AtelierCurtainView";

interface AtelierCurtainProps {
  businessName: string;
}

type CurtainPhase = "loading" | "lifting" | "gone";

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

  return (
    <AtelierCurtainView
      businessName={businessName}
      progress={progress}
      isLifting={phase === "lifting"}
    />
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
