"use client";

import { useEffect, useRef, useState } from "react";

import ShaderCanvas from "@/components/public/webgl/ShaderCanvas";
import { shouldEnableHoverReveal } from "@/components/public/webgl/capabilities";
import { useWebGLEnhancement } from "@/components/public/webgl/hooks/useWebGLEnhancement";
import commonShaderSource from "@/components/public/webgl/shaders/common.glsl";
import rippleShaderSource from "@/components/public/webgl/shaders/ripple.frag";

type PointerState = {
  x: number;
  y: number;
};

type ProjectPreviewHoverWebGLProps = {
  accentColor: string;
};

const RIPPLE_SHADER = `${commonShaderSource}\n${rippleShaderSource}`;

const DEFAULT_POINTER: PointerState = {
  x: 0.5,
  y: 0.5,
};

const clamp = (value: number) => Math.min(1, Math.max(0, value));

export default function ProjectPreviewHoverWebGL({ accentColor }: ProjectPreviewHoverWebGLProps) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const { hasFinePointer, tier } = useWebGLEnhancement();
  const [intensity, setIntensity] = useState(0);
  const [pointer, setPointer] = useState(DEFAULT_POINTER);

  const isEnabled = shouldEnableHoverReveal({ hasFinePointer, tier });

  useEffect(() => {
    if (!isEnabled) {
      setIntensity(0);
      setPointer(DEFAULT_POINTER);
      return;
    }

    const host = wrapperRef.current?.parentElement;

    if (!(host instanceof HTMLElement)) {
      return;
    }

    const handlePointerEnter = () => {
      setIntensity(0.92);
    };

    const handlePointerLeave = () => {
      setIntensity(0);
      setPointer(DEFAULT_POINTER);
    };

    const handlePointerMove = (event: PointerEvent) => {
      const rect = host.getBoundingClientRect();

      if (rect.width <= 0 || rect.height <= 0) {
        return;
      }

      setPointer({
        x: clamp((event.clientX - rect.left) / rect.width),
        y: 1 - clamp((event.clientY - rect.top) / rect.height),
      });
    };

    host.addEventListener("pointerenter", handlePointerEnter);
    host.addEventListener("pointerleave", handlePointerLeave);
    host.addEventListener("pointermove", handlePointerMove);

    return () => {
      host.removeEventListener("pointerenter", handlePointerEnter);
      host.removeEventListener("pointerleave", handlePointerLeave);
      host.removeEventListener("pointermove", handlePointerMove);
    };
  }, [isEnabled]);

  if (!isEnabled) {
    return null;
  }

  return (
    <div
      ref={wrapperRef}
      aria-hidden
      className={`pointer-events-none absolute inset-0 transition duration-300 ${
        intensity > 0 ? "opacity-100" : "opacity-0"
      }`}
    >
      <ShaderCanvas
        className="h-full w-full"
        color={accentColor}
        fragmentShader={RIPPLE_SHADER}
        intensity={intensity}
        pointer={pointer}
        quality="full"
        testId="project-preview-hover-webgl"
      />
    </div>
  );
}
