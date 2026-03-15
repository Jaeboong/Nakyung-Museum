"use client";

import { useEffect, useState } from "react";
import Lenis from "lenis";

import { useScrollAnimation } from "@/hooks/useScrollAnimation";

import { shouldEnableSmoothScroll } from "./publicLayoutUi";

type MotionPreferences = {
  hasCoarsePointer: boolean;
  prefersReducedMotion: boolean;
};

export default function SmoothScroll() {
  const [motionPreferences, setMotionPreferences] = useState<MotionPreferences | null>(null);

  useEffect(() => {
    const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const coarsePointerQuery = window.matchMedia("(pointer: coarse)");

    const syncMotionPreferences = () => {
      setMotionPreferences({
        hasCoarsePointer: coarsePointerQuery.matches,
        prefersReducedMotion: reducedMotionQuery.matches,
      });
    };

    syncMotionPreferences();
    reducedMotionQuery.addEventListener("change", syncMotionPreferences);
    coarsePointerQuery.addEventListener("change", syncMotionPreferences);

    return () => {
      reducedMotionQuery.removeEventListener("change", syncMotionPreferences);
      coarsePointerQuery.removeEventListener("change", syncMotionPreferences);
    };
  }, []);

  useScrollAnimation({ prefersReducedMotion: motionPreferences?.prefersReducedMotion ?? true });

  useEffect(() => {
    if (!motionPreferences || !shouldEnableSmoothScroll(motionPreferences)) {
      return;
    }

    const lenis = new Lenis({
      anchors: true,
      autoRaf: false,
      lerp: 0.07,
      smoothWheel: true,
      wheelMultiplier: 0.95,
    });
    let frameId = 0;
    let isDisposed = false;
    let detachScrollTrigger = () => {};

    const handleLenisFrame = (time: number) => {
      lenis.raf(time);
      frameId = window.requestAnimationFrame(handleLenisFrame);
    };

    const connectScrollTrigger = async () => {
      const scrollTriggerModule = (await import("gsap/ScrollTrigger")) as {
        default?: { refresh: () => void; update: () => void };
        ScrollTrigger?: { refresh: () => void; update: () => void };
      };
      const ScrollTrigger = scrollTriggerModule.ScrollTrigger ?? scrollTriggerModule.default;

      if (isDisposed || !ScrollTrigger) {
        return;
      }

      const syncScrollTrigger = () => {
        ScrollTrigger.update();
      };

      lenis.on("scroll", syncScrollTrigger);
      ScrollTrigger.refresh();
      detachScrollTrigger = () => {
        lenis.off("scroll", syncScrollTrigger);
      };
    };

    void connectScrollTrigger();
    frameId = window.requestAnimationFrame(handleLenisFrame);

    return () => {
      isDisposed = true;
      window.cancelAnimationFrame(frameId);
      detachScrollTrigger();
      lenis.destroy();
    };
  }, [motionPreferences]);

  return null;
}
