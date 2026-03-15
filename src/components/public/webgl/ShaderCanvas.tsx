"use client";

import { useRef } from "react";

import { useShader } from "@/components/public/webgl/hooks/useShader";

type PointerState = {
  x: number;
  y: number;
};

type ShaderCanvasProps = {
  className?: string;
  color?: string;
  disabled?: boolean;
  fragmentShader: string;
  intensity?: number;
  pointer?: PointerState;
  quality: "reduced" | "full";
  testId?: string;
};

export default function ShaderCanvas({
  className,
  color,
  disabled = false,
  fragmentShader,
  intensity = 0,
  pointer,
  quality,
  testId,
}: ShaderCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useShader({
    canvasRef,
    color,
    disabled,
    fragmentShader,
    intensity,
    pointer,
    quality,
  });

  if (disabled) {
    return null;
  }

  return <canvas ref={canvasRef} aria-hidden className={className} data-testid={testId} />;
}
