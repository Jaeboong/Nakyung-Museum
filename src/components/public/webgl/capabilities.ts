export type WebGLEnhancementTier = "off" | "reduced" | "full";
export type WebGLContextName = "webgl2" | "webgl" | null;

type WebGLEnhancementInput = {
  supportsWebGL: boolean;
  prefersReducedMotion: boolean;
  hasCoarsePointer: boolean;
  hardwareConcurrency?: number;
  deviceMemory?: number;
};

type HoverRevealCapability = {
  tier: WebGLEnhancementTier;
  hasFinePointer: boolean;
};

type WebGLSupport = {
  supported: boolean;
  contextName: WebGLContextName;
};

export const detectWebGLSupport = (canvas: HTMLCanvasElement | null): WebGLSupport => {
  if (!canvas) {
    return { supported: false, contextName: null };
  }

  try {
    const webgl2 = canvas.getContext("webgl2");

    if (webgl2) {
      return { supported: true, contextName: "webgl2" };
    }

    const webgl = canvas.getContext("webgl");

    if (webgl) {
      return { supported: true, contextName: "webgl" };
    }
  } catch {
    return { supported: false, contextName: null };
  }

  return { supported: false, contextName: null };
};

export const resolveWebGLEnhancementTier = ({
  supportsWebGL,
  prefersReducedMotion,
  hasCoarsePointer,
  hardwareConcurrency,
  deviceMemory,
}: WebGLEnhancementInput): WebGLEnhancementTier => {
  if (!supportsWebGL || prefersReducedMotion || hasCoarsePointer) {
    return "off";
  }

  const limitedCpu = typeof hardwareConcurrency === "number" && hardwareConcurrency > 0 && hardwareConcurrency <= 4;
  const limitedMemory = typeof deviceMemory === "number" && deviceMemory > 0 && deviceMemory <= 4;

  return limitedCpu || limitedMemory ? "reduced" : "full";
};

export const shouldEnableHoverReveal = ({ tier, hasFinePointer }: HoverRevealCapability) =>
  tier === "full" && hasFinePointer;
