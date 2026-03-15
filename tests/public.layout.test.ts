import { describe, expect, test } from "vitest";

type PublicLayoutUiModule = typeof import("@/components/public/layout/publicLayoutUi");

const loadPublicLayoutUiModule = async (): Promise<Partial<PublicLayoutUiModule>> => {
  try {
    return await import("@/components/public/layout/publicLayoutUi");
  } catch {
    return {};
  }
};

describe("public layout helpers", () => {
  test("formatPreloaderProgress zero-pads and clamps progress", async () => {
    const publicLayoutUiModule = await loadPublicLayoutUiModule();

    expect(publicLayoutUiModule.formatPreloaderProgress).toBeDefined();

    expect(publicLayoutUiModule.formatPreloaderProgress?.(1)).toBe("001");
    expect(publicLayoutUiModule.formatPreloaderProgress?.(42.4)).toBe("042");
    expect(publicLayoutUiModule.formatPreloaderProgress?.(1000)).toBe("100");
  });

  test("public navigation links point to exhibition and about", async () => {
    const publicLayoutUiModule = await loadPublicLayoutUiModule();

    expect(publicLayoutUiModule.PUBLIC_NAV_LINKS).toBeDefined();

    expect(publicLayoutUiModule.PUBLIC_NAV_LINKS).toEqual([
      { href: "/exhibition", label: "Exhibition" },
      { href: "/about", label: "About" },
    ]);
  });

  test("shouldUseCustomCursor only enables precise pointers without reduced motion", async () => {
    const publicLayoutUiModule = await loadPublicLayoutUiModule();

    expect(publicLayoutUiModule.shouldUseCustomCursor).toBeDefined();

    expect(
      publicLayoutUiModule.shouldUseCustomCursor?.({
        hasFinePointer: true,
        prefersReducedMotion: false,
      }),
    ).toBe(true);
    expect(
      publicLayoutUiModule.shouldUseCustomCursor?.({
        hasFinePointer: false,
        prefersReducedMotion: false,
      }),
    ).toBe(false);
    expect(
      publicLayoutUiModule.shouldUseCustomCursor?.({
        hasFinePointer: true,
        prefersReducedMotion: true,
      }),
    ).toBe(false);
  });
});
