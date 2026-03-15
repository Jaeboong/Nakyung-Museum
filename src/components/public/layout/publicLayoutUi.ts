export const PUBLIC_NAV_LINKS = [
  { href: "/exhibition", label: "Exhibition" },
  { href: "/about", label: "About" },
] as const;

export const PUBLIC_PRELOADER_STORAGE_KEY = "nakyung-public-preloader";

export const formatPreloaderProgress = (value: number) =>
  Math.min(100, Math.max(1, Math.floor(value))).toString().padStart(3, "0");

type CustomCursorCapability = {
  hasFinePointer: boolean;
  prefersReducedMotion: boolean;
};

type SmoothScrollCapability = {
  hasCoarsePointer: boolean;
  prefersReducedMotion: boolean;
};

export const shouldUseCustomCursor = ({
  hasFinePointer,
  prefersReducedMotion,
}: CustomCursorCapability) => hasFinePointer && !prefersReducedMotion;

export const shouldEnableSmoothScroll = ({
  hasCoarsePointer,
  prefersReducedMotion,
}: SmoothScrollCapability) => !hasCoarsePointer && !prefersReducedMotion;
