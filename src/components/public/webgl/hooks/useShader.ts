"use client";

import { useEffect, useRef } from "react";

import { detectWebGLSupport } from "@/components/public/webgl/capabilities";

type PointerState = {
  x: number;
  y: number;
};

type UseShaderOptions = {
  canvasRef: React.RefObject<HTMLCanvasElement | null>;
  color?: string;
  disabled?: boolean;
  fragmentShader: string;
  intensity?: number;
  pointer?: PointerState;
  quality: "reduced" | "full";
};

const VERTEX_SHADER_SOURCE = `
attribute vec2 a_position;
varying vec2 v_uv;

void main() {
  v_uv = (a_position + 1.0) * 0.5;
  gl_Position = vec4(a_position, 0.0, 1.0);
}
`;

const DEFAULT_POINTER: PointerState = {
  x: 0.5,
  y: 0.5,
};

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

const hexToRgb = (value?: string) => {
  if (!value || !/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(value)) {
    return [0.91, 0.89, 0.85] as const;
  }

  const normalized =
    value.length === 4
      ? `#${value[1]}${value[1]}${value[2]}${value[2]}${value[3]}${value[3]}`
      : value;

  const red = Number.parseInt(normalized.slice(1, 3), 16) / 255;
  const green = Number.parseInt(normalized.slice(3, 5), 16) / 255;
  const blue = Number.parseInt(normalized.slice(5, 7), 16) / 255;

  return [red, green, blue] as const;
};

const createShader = (
  gl: WebGLRenderingContext | WebGL2RenderingContext,
  type: number,
  source: string,
) => {
  const shader = gl.createShader(type);

  if (!shader) {
    return null;
  }

  gl.shaderSource(shader, source);
  gl.compileShader(shader);

  if (gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    return shader;
  }

  gl.deleteShader(shader);

  return null;
};

const createProgram = (
  gl: WebGLRenderingContext | WebGL2RenderingContext,
  fragmentShaderSource: string,
) => {
  const vertexShader = createShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER_SOURCE);
  const fragmentShader = createShader(gl, gl.FRAGMENT_SHADER, fragmentShaderSource);

  if (!vertexShader || !fragmentShader) {
    return null;
  }

  const program = gl.createProgram();

  if (!program) {
    gl.deleteShader(vertexShader);
    gl.deleteShader(fragmentShader);
    return null;
  }

  gl.attachShader(program, vertexShader);
  gl.attachShader(program, fragmentShader);
  gl.linkProgram(program);

  gl.deleteShader(vertexShader);
  gl.deleteShader(fragmentShader);

  if (gl.getProgramParameter(program, gl.LINK_STATUS)) {
    return program;
  }

  gl.deleteProgram(program);

  return null;
};

export const useShader = ({
  canvasRef,
  color,
  disabled = false,
  fragmentShader,
  intensity = 0,
  pointer = DEFAULT_POINTER,
  quality,
}: UseShaderOptions) => {
  const pointerRef = useRef(pointer);
  const intensityRef = useRef(intensity);
  const colorRef = useRef(color);

  useEffect(() => {
    pointerRef.current = pointer;
  }, [pointer]);

  useEffect(() => {
    intensityRef.current = intensity;
  }, [intensity]);

  useEffect(() => {
    colorRef.current = color;
  }, [color]);

  useEffect(() => {
    if (disabled) {
      return;
    }

    const canvas = canvasRef.current;

    if (!canvas) {
      return;
    }

    const support = detectWebGLSupport(canvas);

    if (!support.contextName) {
      return;
    }

    const gl = canvas.getContext(support.contextName, {
      alpha: true,
      antialias: false,
      premultipliedAlpha: false,
      powerPreference: quality === "full" ? "high-performance" : "low-power",
    }) as WebGLRenderingContext | WebGL2RenderingContext | null;

    if (!gl) {
      return;
    }

    const program = createProgram(gl, fragmentShader);

    if (!program) {
      return;
    }

    const positionBuffer = gl.createBuffer();

    if (!positionBuffer) {
      gl.deleteProgram(program);
      return;
    }

    gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);

    const positionLocation = gl.getAttribLocation(program, "a_position");
    const timeLocation = gl.getUniformLocation(program, "u_time");
    const resolutionLocation = gl.getUniformLocation(program, "u_resolution");
    const pointerLocation = gl.getUniformLocation(program, "u_pointer");
    const intensityLocation = gl.getUniformLocation(program, "u_intensity");
    const colorLocation = gl.getUniformLocation(program, "u_color");

    let frameId = 0;
    let isVisible = true;

    const resizeCanvas = () => {
      const bounds = canvas.getBoundingClientRect();
      const devicePixelRatio = window.devicePixelRatio || 1;
      const renderScale = quality === "full" ? Math.min(devicePixelRatio, 1.75) : 1;
      const width = Math.max(1, Math.round(bounds.width * renderScale));
      const height = Math.max(1, Math.round(bounds.height * renderScale));

      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }

      gl.viewport(0, 0, width, height);
    };

    const resizeObserver = new ResizeObserver(() => {
      resizeCanvas();
    });
    resizeObserver.observe(canvas);

    const visibilityObserver = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry?.isIntersecting ?? true;
      },
      { threshold: 0.05 },
    );
    visibilityObserver.observe(canvas);

    resizeCanvas();
    gl["useProgram"](program);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer);
    gl.enableVertexAttribArray(positionLocation);
    gl.vertexAttribPointer(positionLocation, 2, gl.FLOAT, false, 0, 0);

    const renderFrame = (timestamp: number) => {
      if (isVisible) {
        resizeCanvas();
        const [red, green, blue] = hexToRgb(colorRef.current);
        const nextPointer = pointerRef.current;

        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT);

        if (timeLocation) {
          gl.uniform1f(timeLocation, timestamp * 0.001);
        }

        if (resolutionLocation) {
          gl.uniform2f(resolutionLocation, canvas.width, canvas.height);
        }

        if (pointerLocation) {
          gl.uniform2f(
            pointerLocation,
            clamp(nextPointer.x, 0, 1),
            clamp(nextPointer.y, 0, 1),
          );
        }

        if (intensityLocation) {
          gl.uniform1f(intensityLocation, Math.max(0, intensityRef.current));
        }

        if (colorLocation) {
          gl.uniform3f(colorLocation, red, green, blue);
        }

        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      }

      frameId = window.requestAnimationFrame(renderFrame);
    };

    frameId = window.requestAnimationFrame(renderFrame);

    return () => {
      window.cancelAnimationFrame(frameId);
      resizeObserver.disconnect();
      visibilityObserver.disconnect();
      gl.deleteBuffer(positionBuffer);
      gl.deleteProgram(program);
    };
  }, [canvasRef, disabled, fragmentShader, quality]);
};
