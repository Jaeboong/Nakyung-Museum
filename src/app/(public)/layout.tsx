import type { ReactNode } from "react";
import { Cormorant_Garamond, IBM_Plex_Mono, Syne } from "next/font/google";

import CustomCursor from "@/components/public/layout/CustomCursor";
import Navigation from "@/components/public/layout/Navigation";
import Preloader from "@/components/public/layout/Preloader";
import SmoothScroll from "@/components/public/layout/SmoothScroll";

const displayFont = Cormorant_Garamond({
  subsets: ["latin"],
  variable: "--font-public-display",
  weight: ["400", "500", "600", "700"],
});

const bodyFont = Syne({
  subsets: ["latin"],
  variable: "--font-public-body",
  weight: ["400", "500", "600", "700"],
});

const monoFont = IBM_Plex_Mono({
  subsets: ["latin"],
  variable: "--font-public-mono",
  weight: ["400", "500"],
});

type PublicLayoutProps = Readonly<{
  children: ReactNode;
}>;

export default function PublicLayout({ children }: PublicLayoutProps) {
  return (
    <div
      data-motion-root="public"
      className={`${displayFont.variable} ${bodyFont.variable} ${monoFont.variable} public-shell-theme relative min-h-screen overflow-x-clip bg-[var(--public-bg)] text-[var(--public-text)]`}
    >
      <SmoothScroll />
      <Preloader />
      <CustomCursor />

      <div aria-hidden className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
        <div className="absolute left-[-12rem] top-[-12rem] h-[28rem] w-[28rem] rounded-full bg-[radial-gradient(circle,var(--public-spotlight),transparent_62%)] blur-3xl" />
        <div className="absolute bottom-[-14rem] right-[-10rem] h-[26rem] w-[26rem] rounded-full border border-[var(--public-border)]" />
        <div className="public-noise absolute inset-0 opacity-60" />
      </div>

      <Navigation />

      <main data-testid="public-page-shell" className="relative z-10 min-h-screen pt-24 sm:pt-28">
        {children}
      </main>
    </div>
  );
}
