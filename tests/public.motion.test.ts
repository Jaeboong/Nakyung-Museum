import { describe, expect, test } from "vitest";

type PublicLayoutUiModule = {
  shouldEnableSmoothScroll?: (capability: {
    hasCoarsePointer: boolean;
    prefersReducedMotion: boolean;
  }) => boolean;
};

type ScrollAnimationModule = {
  PUBLIC_SCROLL_REVEAL_TARGETS?: Array<{ selector: string }>;
  shouldEnableScrollAnimation?: (capability: { prefersReducedMotion: boolean }) => boolean;
};

const loadPublicLayoutUiModule = async (): Promise<PublicLayoutUiModule> => {
  try {
    return (await import("@/components/public/layout/publicLayoutUi")) as PublicLayoutUiModule;
  } catch {
    return {};
  }
};

const loadScrollAnimationModule = async (): Promise<ScrollAnimationModule> => {
  try {
    return (await import("@/hooks/useScrollAnimation")) as ScrollAnimationModule;
  } catch {
    return {};
  }
};

describe("public motion helpers", () => {
  test("shouldEnableSmoothScroll only enables desktop-friendly motion", async () => {
    const publicLayoutUiModule = await loadPublicLayoutUiModule();

    expect(publicLayoutUiModule.shouldEnableSmoothScroll).toBeDefined();

    expect(
      publicLayoutUiModule.shouldEnableSmoothScroll?.({
        hasCoarsePointer: false,
        prefersReducedMotion: false,
      }),
    ).toBe(true);
    expect(
      publicLayoutUiModule.shouldEnableSmoothScroll?.({
        hasCoarsePointer: true,
        prefersReducedMotion: false,
      }),
    ).toBe(false);
    expect(
      publicLayoutUiModule.shouldEnableSmoothScroll?.({
        hasCoarsePointer: false,
        prefersReducedMotion: true,
      }),
    ).toBe(false);
  });

  test("shared motion config covers the public museum selectors", async () => {
    const scrollAnimationModule = await loadScrollAnimationModule();

    expect(scrollAnimationModule.PUBLIC_SCROLL_REVEAL_TARGETS).toBeDefined();
    expect(scrollAnimationModule.shouldEnableScrollAnimation).toBeDefined();

    const selectors = new Set(
      scrollAnimationModule.PUBLIC_SCROLL_REVEAL_TARGETS?.map((target) => target.selector) ?? [],
    );

    expect(scrollAnimationModule.shouldEnableScrollAnimation?.({ prefersReducedMotion: false })).toBe(true);
    expect(scrollAnimationModule.shouldEnableScrollAnimation?.({ prefersReducedMotion: true })).toBe(false);
    expect(selectors).toEqual(
      new Set([
        '[data-testid="public-page-shell"]',
        '[data-testid="public-nav"]',
        '[data-testid="museum-hero-title"]',
        '[data-testid="home-project-preview"]',
        '[data-testid="exhibition-project-card"]',
        '[data-testid="project-detail-title"]',
        '[data-testid="artwork-viewer"]',
        '[data-testid="artwork-caption"]',
        '[data-testid="project-nav"]',
        '[data-testid="about-hero"]',
        '[data-testid="about-bio"]',
        '[data-testid="about-contacts"]',
      ]),
    );
  });
});
