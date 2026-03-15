import Link from "next/link";

export default function Footer() {
  return (
    <footer
      data-testid="home-footer"
      className="relative overflow-hidden rounded-[2.5rem] border border-[var(--public-border)] bg-[linear-gradient(180deg,rgba(17,17,17,0.9),rgba(8,8,8,0.98))] px-7 py-10 sm:px-10 sm:py-12"
    >
      <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute left-[-8rem] top-1/2 h-56 w-56 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(255,255,255,0.08),transparent_68%)]" />
        <div className="absolute right-[-5rem] top-[-3rem] h-40 w-40 rounded-full border border-[var(--public-border)] opacity-40" />
      </div>

      <div className="relative z-10 flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="public-kicker">Footer Handoff</p>
          <p className="mt-4 font-[var(--font-public-display)] text-4xl leading-[0.92] tracking-[-0.04em] text-[var(--public-text)] sm:text-5xl lg:text-6xl">
            Continue through the museum.
          </p>
          <p className="mt-4 max-w-2xl text-sm leading-7 text-[var(--public-muted-strong)]">
            Continue into the exhibition rooms or pause with the artist note before returning to
            the museum floor.
          </p>
        </div>

        <div className="flex flex-wrap gap-4">
          <Link
            href="/exhibition"
            className="public-link public-link-primary"
            data-cursor="pointer"
          >
            Explore Exhibition
          </Link>
          <Link
            href="/about"
            className="public-link public-link-secondary"
            data-cursor="pointer"
          >
            About the Artist
          </Link>
        </div>
      </div>
    </footer>
  );
}
