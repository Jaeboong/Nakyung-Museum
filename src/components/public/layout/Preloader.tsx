"use client";

import { useEffect, useState } from "react";

import { PUBLIC_PRELOADER_STORAGE_KEY, formatPreloaderProgress } from "./publicLayoutUi";

export default function Preloader() {
  const [progress, setProgress] = useState(1);
  const [status, setStatus] = useState<"booting" | "loading" | "complete">("booting");

  useEffect(() => {
    const hasVisited = window.sessionStorage.getItem(PUBLIC_PRELOADER_STORAGE_KEY) === "visited";

    if (hasVisited) {
      setProgress(100);
      setStatus("complete");
      return;
    }

    let frameId = 0;
    let completionTimeout = 0;
    const startedAt = performance.now();
    const duration = 900;

    setStatus("loading");

    const tick = (now: number) => {
      const elapsed = now - startedAt;
      const ratio = Math.min(elapsed / duration, 1);
      const nextProgress = 1 + Math.floor(ratio * 99);

      setProgress(nextProgress);

      if (ratio < 1) {
        frameId = window.requestAnimationFrame(tick);
        return;
      }

      window.sessionStorage.setItem(PUBLIC_PRELOADER_STORAGE_KEY, "visited");
      completionTimeout = window.setTimeout(() => {
        setStatus("complete");
      }, 220);
    };

    frameId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(frameId);
      window.clearTimeout(completionTimeout);
    };
  }, []);

  return (
    <div
      aria-hidden={status === "complete"}
      data-state={status}
      data-testid="public-preloader"
      className={`pointer-events-none fixed inset-0 z-[60] flex items-end justify-between bg-[var(--public-bg)] px-5 py-8 transition duration-700 sm:px-8 sm:py-10 lg:px-12 ${status === "loading" ? "visible opacity-100" : "invisible opacity-0"}`}
    >
      <div>
        <p className="public-kicker">Museum Prelude</p>
        <p className="mt-4 font-[var(--font-public-display)] text-4xl text-[var(--public-text)] sm:text-5xl">
          Nakyung Museum
        </p>
      </div>

      <div className="text-right">
        <p className="public-preloader-copy public-index text-[var(--public-text)]">
          {formatPreloaderProgress(progress)}
        </p>
        <p className="mt-3 text-sm uppercase tracking-[0.28em] text-[var(--public-subtle)]">
          Archiving Light
        </p>
      </div>
    </div>
  );
}
