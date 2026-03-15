"use client";

import { useEffect, useState } from "react";

import {
  detectWebGLSupport,
  type WebGLContextName,
  type WebGLEnhancementTier,
  resolveWebGLEnhancementTier,
} from "@/components/public/webgl/capabilities";

type WebGLEnhancementState = {
  contextName: WebGLContextName;
  hasFinePointer: boolean;
  supportsWebGL: boolean;
  tier: WebGLEnhancementTier;
};

const DEFAULT_STATE: WebGLEnhancementState = {
  contextName: null,
  hasFinePointer: false,
  supportsWebGL: false,
  tier: "off",
};

type NavigatorWithMemory = Navigator & {
  deviceMemory?: number;
};

export const useWebGLEnhancement = () => {
  const [state, setState] = useState<WebGLEnhancementState>(DEFAULT_STATE);

  useEffect(() => {
    const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const coarsePointerQuery = window.matchMedia("(pointer: coarse)");
    const finePointerQuery = window.matchMedia("(pointer: fine)");

    const syncCapability = () => {
      const probeCanvas = document.createElement("canvas");
      const support = detectWebGLSupport(probeCanvas);
      const navigatorWithMemory = navigator as NavigatorWithMemory;

      setState({
        contextName: support.contextName,
        hasFinePointer: finePointerQuery.matches,
        supportsWebGL: support.supported,
        tier: resolveWebGLEnhancementTier({
          supportsWebGL: support.supported,
          prefersReducedMotion: reducedMotionQuery.matches,
          hasCoarsePointer: coarsePointerQuery.matches,
          hardwareConcurrency: navigator.hardwareConcurrency,
          deviceMemory: navigatorWithMemory.deviceMemory,
        }),
      });
    };

    syncCapability();
    reducedMotionQuery.addEventListener("change", syncCapability);
    coarsePointerQuery.addEventListener("change", syncCapability);
    finePointerQuery.addEventListener("change", syncCapability);

    return () => {
      reducedMotionQuery.removeEventListener("change", syncCapability);
      coarsePointerQuery.removeEventListener("change", syncCapability);
      finePointerQuery.removeEventListener("change", syncCapability);
    };
  }, []);

  return state;
};
