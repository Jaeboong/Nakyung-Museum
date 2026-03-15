import Link from "next/link";

import type { HomeProjectPreviewItem } from "@/components/public/gallery/ProjectPreview";
import HeroAmbientWebGL from "@/components/public/webgl/HeroAmbientWebGL";

type HeroSectionProps = {
  leadProject?: HomeProjectPreviewItem;
};

export default function HeroSection({ leadProject }: HeroSectionProps) {
const leadArtworkLabel =
  typeof leadProject?.artworkCount === "number"
    ? `${leadProject.artworkCount} works prepared`
      : "First room announcement forthcoming";

  return (
    <section
      id="museum-hero-surface"
      className="relative min-h-[calc(100svh-9rem)] overflow-hidden pt-12 lg:pt-20"
    >
      <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden rounded-[2.5rem]">
        <HeroAmbientWebGL containerId="museum-hero-surface" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(255,255,255,0.1),transparent_38%),linear-gradient(135deg,rgba(255,255,255,0.02),transparent_55%)]" />
        <div className="absolute inset-x-[14%] bottom-[-18%] h-[30rem] rounded-full border border-[var(--public-border)] opacity-60" />
        <div className="absolute right-[8%] top-[10%] h-40 w-40 rounded-full border border-[var(--public-border)] opacity-30" />
      </div>

      <div className="relative z-10 grid gap-10 lg:grid-cols-[minmax(0,1.28fr)_minmax(22rem,0.72fr)] lg:items-end lg:gap-12">
        <div className="flex min-h-[30rem] flex-col justify-end rounded-[2.5rem] border border-[var(--public-border)] bg-[linear-gradient(180deg,rgba(18,18,18,0.54),rgba(12,12,12,0.82))] px-7 py-8 shadow-[var(--public-shadow)] backdrop-blur-sm sm:px-10 sm:py-10 lg:px-12 lg:py-12">
          <p className="public-kicker">Gallery Entrance</p>
          <h1 data-testid="museum-hero-title" className="public-display-title mt-6 text-[var(--public-text)]">
            Na Kyung
            <br />
            Museum
          </h1>
          <p className="public-body-copy mt-6 max-w-3xl">
            Step through a quiet threshold of paintings, light studies, and archival fragments.
            The landing room holds the museum still for a moment before the exhibition opens in
            full.
          </p>

          <div className="mt-10 flex flex-wrap gap-4">
            <Link
              href="/exhibition"
              className="public-link public-link-primary"
              data-cursor="pointer"
            >
              Enter Exhibition
            </Link>
            <Link
              href="/about"
              className="public-link public-link-secondary"
              data-cursor="pointer"
            >
              Read Artist Note
            </Link>
          </div>
        </div>

        <aside className="public-panel relative overflow-hidden rounded-[2rem] px-6 py-7 sm:px-8 sm:py-9">
          <div className="absolute inset-x-0 top-0 h-px bg-[linear-gradient(90deg,transparent,var(--public-highlight),transparent)]" />
          <p className="public-index">001 / Opening Room</p>

          <div className="mt-7 space-y-7">
            <div>
              <p className="public-kicker">Lead Preview</p>
              <p className="mt-3 font-[var(--font-public-display)] text-3xl leading-tight text-[var(--public-text)] sm:text-4xl">
                {leadProject?.title ?? "The first room will open here"}
              </p>
              <p className="mt-3 text-sm leading-7 text-[var(--public-muted-strong)]">
                {leadProject?.description ??
                  "A lead work, year, and collection count will appear here as soon as the next exhibition is placed on view."}
              </p>
            </div>

            <div className="grid gap-5 border-t border-[var(--public-border)] pt-6 sm:grid-cols-2 sm:gap-6">
              <div>
                <p className="public-index">Year</p>
                <p className="mt-3 text-sm leading-7 text-[var(--public-muted-strong)]">
                  {leadProject?.year ?? "Opening date to be announced"}
                </p>
              </div>
              <div>
                <p className="public-index">Collection</p>
                <p className="mt-3 text-sm leading-7 text-[var(--public-muted-strong)]">
                  {leadArtworkLabel}
                </p>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </section>
  );
}
