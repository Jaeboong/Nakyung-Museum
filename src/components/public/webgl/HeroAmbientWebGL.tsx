"use client";

import { useEffect, useState } from "react";

import ShaderCanvas from "@/components/public/webgl/ShaderCanvas";
import commonShaderSource from "@/components/public/webgl/shaders/common.glsl";
import grainShaderSource from "@/components/public/webgl/shaders/grain.frag";
import { useWebGLEnhancement } from "@/components/public/webgl/hooks/useWebGLEnhancement";

type PointerState = {
  x: number;
  y: number;
};

type HeroAmbientWebGLProps = {
  containerId: string;
};

const HERO_GRAIN_SHADER = `${commonShaderSource}\n${grainShaderSource}`;

const DEFAULT_POINTER: PointerState = {
  x: 0.5,
  y: 0.5,
};

const clamp = (value: number) => Math.min(1, Math.max(0, value));

export default function HeroAmbientWebGL({ containerId }: HeroAmbientWebGLProps) {
  const { tier } = useWebGLEnhancement();
  const [pointer, setPointer] = useState(DEFAULT_POINTER);

  useEffect(() => {
    if (tier === "off") {
      setPointer(DEFAULT_POINTER);
      return;
    }

    const host = document.getElementById(containerId);

    if (!host) {
      return;
    }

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

    const resetPointer = () => {
      setPointer(DEFAULT_POINTER);
    };

    host.addEventListener("pointermove", handlePointerMove);
    host.addEventListener("pointerleave", resetPointer);

    return () => {
      host.removeEventListener("pointermove", handlePointerMove);
      host.removeEventListener("pointerleave", resetPointer);
    };
  }, [containerId, tier]);

  if (tier === "off") {
    return null;
  }

  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 opacity-80 mix-blend-screen">
      <ShaderCanvas
        className="h-full w-full"
        color="#baa27d"
        fragmentShader={HERO_GRAIN_SHADER}
        intensity={tier === "full" ? 0.72 : 0.42}
        pointer={pointer}
        quality={tier}
        testId="hero-webgl-backdrop"
      />
    </div>
  );
}
