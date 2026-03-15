import { describe, expect, test } from "vitest";

type WebGLCapabilitiesModule = {
  resolveWebGLEnhancementTier?: (input: {
    supportsWebGL: boolean;
    prefersReducedMotion: boolean;
    hasCoarsePointer: boolean;
    hardwareConcurrency?: number;
    deviceMemory?: number;
  }) => "off" | "reduced" | "full";
  shouldEnableHoverReveal?: (input: {
    tier: "off" | "reduced" | "full";
    hasFinePointer: boolean;
  }) => boolean;
};

const loadWebGLCapabilitiesModule = async (): Promise<WebGLCapabilitiesModule> => {
  try {
    return (await import("@/components/public/webgl/capabilities")) as WebGLCapabilitiesModule;
  } catch {
    return {};
  }
};

describe("public webgl capability helpers", () => {
  test("disables enhancements when WebGL is unavailable or motion should stay off", async () => {
    const capabilitiesModule = await loadWebGLCapabilitiesModule();

    expect(capabilitiesModule.resolveWebGLEnhancementTier).toBeDefined();
    expect(
      capabilitiesModule.resolveWebGLEnhancementTier?.({
        supportsWebGL: false,
        prefersReducedMotion: false,
        hasCoarsePointer: false,
        hardwareConcurrency: 8,
        deviceMemory: 8,
      }),
    ).toBe("off");
    expect(
      capabilitiesModule.resolveWebGLEnhancementTier?.({
        supportsWebGL: true,
        prefersReducedMotion: true,
        hasCoarsePointer: false,
        hardwareConcurrency: 8,
        deviceMemory: 8,
      }),
    ).toBe("off");
    expect(
      capabilitiesModule.resolveWebGLEnhancementTier?.({
        supportsWebGL: true,
        prefersReducedMotion: false,
        hasCoarsePointer: true,
        hardwareConcurrency: 8,
        deviceMemory: 8,
      }),
    ).toBe("off");
  });

  test("drops to reduced quality on lower-capability desktops and keeps hover effect opt-in", async () => {
    const capabilitiesModule = await loadWebGLCapabilitiesModule();

    expect(capabilitiesModule.resolveWebGLEnhancementTier).toBeDefined();
    expect(capabilitiesModule.shouldEnableHoverReveal).toBeDefined();

    expect(
      capabilitiesModule.resolveWebGLEnhancementTier?.({
        supportsWebGL: true,
        prefersReducedMotion: false,
        hasCoarsePointer: false,
        hardwareConcurrency: 2,
        deviceMemory: 2,
      }),
    ).toBe("reduced");
    expect(
      capabilitiesModule.resolveWebGLEnhancementTier?.({
        supportsWebGL: true,
        prefersReducedMotion: false,
        hasCoarsePointer: false,
        hardwareConcurrency: 8,
        deviceMemory: 8,
      }),
    ).toBe("full");
    expect(
      capabilitiesModule.shouldEnableHoverReveal?.({ tier: "off", hasFinePointer: true }),
    ).toBe(false);
    expect(
      capabilitiesModule.shouldEnableHoverReveal?.({ tier: "reduced", hasFinePointer: true }),
    ).toBe(false);
    expect(
      capabilitiesModule.shouldEnableHoverReveal?.({ tier: "full", hasFinePointer: false }),
    ).toBe(false);
    expect(
      capabilitiesModule.shouldEnableHoverReveal?.({ tier: "full", hasFinePointer: true }),
    ).toBe(true);
  });
});
