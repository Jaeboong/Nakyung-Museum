import Link from "next/link";

import { PUBLIC_NAV_LINKS } from "./publicLayoutUi";

export default function Navigation() {
  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-40 px-5 pt-5 sm:px-8 sm:pt-6 lg:px-12">
      <div
        data-testid="public-nav"
        className="pointer-events-auto mx-auto flex max-w-7xl items-center justify-between gap-5 rounded-full border border-[var(--public-border)] bg-[var(--public-surface)] px-4 py-3 shadow-[var(--public-shadow)] backdrop-blur-xl sm:px-6"
      >
        <Link
          href="/"
          className="font-[var(--font-public-display)] text-2xl leading-none tracking-[-0.04em] text-[var(--public-text)] transition duration-300 hover:text-[var(--public-text)]"
          data-cursor="pointer"
        >
          Na Kyung
        </Link>

        <nav aria-label="Public site" className="flex items-center gap-2 sm:gap-3">
          {PUBLIC_NAV_LINKS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="rounded-full px-3 py-2 text-sm font-medium text-[var(--public-muted-strong)] transition duration-300 hover:bg-[var(--public-hover)] hover:text-[var(--public-text)] sm:px-4"
              data-cursor="pointer"
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
