"use client";

import { useEffect, useState } from "react";

import { shouldUseCustomCursor } from "./publicLayoutUi";

type CursorPosition = {
  x: number;
  y: number;
};

const DEFAULT_POSITION: CursorPosition = {
  x: 0,
  y: 0,
};

export default function CustomCursor() {
  const [isEnabled, setIsEnabled] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const [isPointerTarget, setIsPointerTarget] = useState(false);
  const [position, setPosition] = useState<CursorPosition>(DEFAULT_POSITION);

  useEffect(() => {
    const finePointerQuery = window.matchMedia("(pointer: fine)");
    const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

    const updateCapability = () => {
      setIsEnabled(
        shouldUseCustomCursor({
          hasFinePointer: finePointerQuery.matches,
          prefersReducedMotion: reducedMotionQuery.matches,
        }),
      );
    };

    updateCapability();
    finePointerQuery.addEventListener("change", updateCapability);
    reducedMotionQuery.addEventListener("change", updateCapability);

    return () => {
      finePointerQuery.removeEventListener("change", updateCapability);
      reducedMotionQuery.removeEventListener("change", updateCapability);
    };
  }, []);

  useEffect(() => {
    if (!isEnabled) {
      setIsVisible(false);
      setIsPointerTarget(false);
      return;
    }

    const handleMouseMove = (event: MouseEvent) => {
      setPosition({ x: event.clientX, y: event.clientY });
      setIsVisible(true);
    };

    const updatePointerTarget = (event: MouseEvent) => {
      const nextTarget =
        event.target instanceof Element ? event.target.closest('[data-cursor="pointer"]') : null;
      setIsPointerTarget(Boolean(nextTarget));
    };

    const hideCursor = () => {
      setIsVisible(false);
      setIsPointerTarget(false);
    };

    document.addEventListener("mousemove", handleMouseMove);
    document.addEventListener("mouseover", updatePointerTarget);
    document.addEventListener("mouseout", updatePointerTarget);
    document.addEventListener("mouseleave", hideCursor);
    window.addEventListener("blur", hideCursor);

    return () => {
      document.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseover", updatePointerTarget);
      document.removeEventListener("mouseout", updatePointerTarget);
      document.removeEventListener("mouseleave", hideCursor);
      window.removeEventListener("blur", hideCursor);
    };
  }, [isEnabled]);

  if (!isEnabled) {
    return null;
  }

  return (
    <div
      aria-hidden
      className="pointer-events-none fixed left-0 top-0 z-50 hidden md:block"
      style={{ transform: `translate3d(${position.x}px, ${position.y}px, 0)` }}
    >
      <div
        className={`public-cursor relative flex h-7 w-7 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-[var(--public-border-strong)] bg-[var(--public-hover)] transition duration-200 ${isVisible ? "opacity-100" : "opacity-0"} ${isPointerTarget ? "scale-200 border-[var(--public-text)] bg-[var(--public-hover-strong)]" : "scale-100"}`}
      >
        <span className="h-1.5 w-1.5 rounded-full bg-[var(--public-text)]" />
      </div>
    </div>
  );
}
