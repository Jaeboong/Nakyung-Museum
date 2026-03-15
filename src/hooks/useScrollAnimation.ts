"use client";

import { useEffect } from "react";

export const PUBLIC_MOTION_ROOT_SELECTOR = '[data-motion-root="public"]';

type ScrollAnimationCapability = {
  prefersReducedMotion: boolean;
};

type RevealPreset = "shell" | "nav" | "title" | "section" | "card" | "media" | "caption";

export type PublicScrollRevealTarget = {
  selector: string;
  preset: RevealPreset;
  start?: string;
  staggerStep?: number;
};

type RevealPresetConfig = {
  autoAlpha: number;
  blur: number;
  duration: number;
  ease: string;
  scale: number;
  start: string;
  y: number;
};

type ScrollTriggerPlugin = {
  refresh: () => void;
};

export const PUBLIC_SCROLL_REVEAL_TARGETS: PublicScrollRevealTarget[] = [
  { selector: '[data-testid="public-page-shell"]', preset: "shell", start: "top top+=1%" },
  { selector: '[data-testid="public-nav"]', preset: "nav", start: "top top+=1%" },
  { selector: '[data-testid="museum-hero-title"]', preset: "title", start: "top 92%" },
  { selector: '[data-testid="home-project-preview"]', preset: "section", start: "top 90%" },
  {
    selector: '[data-testid="exhibition-project-card"]',
    preset: "card",
    start: "top 88%",
    staggerStep: 0.05,
  },
  { selector: '[data-testid="project-detail-title"]', preset: "title", start: "top 92%" },
  {
    selector: '[data-testid="artwork-viewer"]',
    preset: "media",
    start: "top 87%",
    staggerStep: 0.04,
  },
  {
    selector: '[data-testid="artwork-caption"]',
    preset: "caption",
    start: "top 89%",
    staggerStep: 0.04,
  },
  { selector: '[data-testid="project-nav"]', preset: "section", start: "top 88%" },
  { selector: '[data-testid="about-hero"]', preset: "section", start: "top 90%" },
  { selector: '[data-testid="about-bio"]', preset: "section", start: "top 90%" },
  { selector: '[data-testid="about-contacts"]', preset: "section", start: "top 90%" },
];

const REVEAL_PRESETS: Record<RevealPreset, RevealPresetConfig> = {
  shell: {
    autoAlpha: 0.96,
    blur: 0,
    duration: 0.72,
    ease: "power2.out",
    scale: 1,
    start: "top top+=1%",
    y: 18,
  },
  nav: {
    autoAlpha: 0.94,
    blur: 0,
    duration: 0.72,
    ease: "power2.out",
    scale: 1,
    start: "top top+=1%",
    y: -18,
  },
  title: {
    autoAlpha: 0.84,
    blur: 0.4,
    duration: 0.94,
    ease: "power3.out",
    scale: 1,
    start: "top 90%",
    y: 28,
  },
  section: {
    autoAlpha: 0.88,
    blur: 0.6,
    duration: 0.9,
    ease: "power2.out",
    scale: 1,
    start: "top 89%",
    y: 34,
  },
  card: {
    autoAlpha: 0.82,
    blur: 1.2,
    duration: 0.94,
    ease: "power3.out",
    scale: 0.992,
    start: "top 88%",
    y: 42,
  },
  media: {
    autoAlpha: 0.84,
    blur: 1.6,
    duration: 1.02,
    ease: "power3.out",
    scale: 0.994,
    start: "top 86%",
    y: 40,
  },
  caption: {
    autoAlpha: 0.9,
    blur: 0.8,
    duration: 0.86,
    ease: "power2.out",
    scale: 1,
    start: "top 88%",
    y: 26,
  },
};

export const shouldEnableScrollAnimation = ({
  prefersReducedMotion,
}: ScrollAnimationCapability) => !prefersReducedMotion;

const getGsapModule = async () => {
  const gsapModule = (await import("gsap")) as {
    default?: { context: typeof import("gsap").gsap.context; fromTo: typeof import("gsap").gsap.fromTo; registerPlugin: typeof import("gsap").gsap.registerPlugin; utils: typeof import("gsap").gsap.utils; };
    gsap?: typeof import("gsap").gsap;
  };

  return gsapModule.gsap ?? gsapModule.default;
};

const getScrollTriggerModule = async () => {
  const scrollTriggerModule = (await import("gsap/ScrollTrigger")) as {
    default?: ScrollTriggerPlugin;
    ScrollTrigger?: ScrollTriggerPlugin;
  };

  return scrollTriggerModule.ScrollTrigger ?? scrollTriggerModule.default;
};

export function useScrollAnimation({ prefersReducedMotion }: ScrollAnimationCapability) {
  useEffect(() => {
    if (!shouldEnableScrollAnimation({ prefersReducedMotion })) {
      return;
    }

    const root = document.querySelector<HTMLElement>(PUBLIC_MOTION_ROOT_SELECTOR) ?? document.body;
    let isDisposed = false;
    let revertContext = () => {};

    const initialize = async () => {
      const [gsap, ScrollTrigger] = await Promise.all([getGsapModule(), getScrollTriggerModule()]);

      if (isDisposed || !gsap || !ScrollTrigger) {
        return;
      }

      gsap.registerPlugin(ScrollTrigger);

      const context = gsap.context(() => {
        PUBLIC_SCROLL_REVEAL_TARGETS.forEach((target) => {
          const preset = REVEAL_PRESETS[target.preset];
          const elements = gsap.utils.toArray<HTMLElement>(target.selector);

          elements.forEach((element, index) => {
            gsap.fromTo(
              element,
              {
                autoAlpha: preset.autoAlpha,
                filter: preset.blur > 0 ? `blur(${preset.blur}px)` : "blur(0px)",
                scale: preset.scale,
                y: preset.y,
              },
              {
                autoAlpha: 1,
                clearProps: "filter,opacity,scale,transform,visibility",
                delay: Math.min(index * (target.staggerStep ?? 0), 0.18),
                duration: preset.duration,
                ease: preset.ease,
                filter: "blur(0px)",
                overwrite: "auto",
                scale: 1,
                y: 0,
                scrollTrigger: {
                  fastScrollEnd: true,
                  once: true,
                  start: target.start ?? preset.start,
                  trigger: element,
                },
              },
            );
          });
        });
      }, root);

      revertContext = () => {
        context.revert();
        ScrollTrigger.refresh();
      };

      ScrollTrigger.refresh();
    };

    void initialize();

    return () => {
      isDisposed = true;
      revertContext();
    };
  }, [prefersReducedMotion]);
}
