import Link from "next/link";

export default function ExhibitionDetailNotFound() {
  return (
    <div className="px-5 pb-20 sm:px-8 lg:px-12 lg:pb-24">
      <div className="mx-auto flex max-w-5xl flex-col gap-10 pt-10 lg:gap-12 lg:pt-16">
        <section className="public-panel rounded-[2.5rem] px-7 py-10 sm:px-10 sm:py-12">
          <p className="public-kicker">Room Not Found</p>
          <h1 className="mt-5 font-[var(--font-public-display)] text-5xl leading-[0.92] tracking-[-0.05em] text-[var(--public-text)] sm:text-6xl lg:text-7xl">
            This exhibition room is not on view.
          </h1>
          <p className="mt-6 max-w-3xl text-sm leading-8 text-[var(--public-muted-strong)]">
            The requested room is either not yet published or has already returned to the archive.
            Continue through the exhibition index or pause at the artist note to re-enter the museum.
          </p>

          <div className="mt-10 flex flex-wrap gap-4">
            <Link href="/exhibition" className="public-link public-link-primary" data-cursor="pointer">
              Return to Exhibition
            </Link>
            <Link href="/about" className="public-link public-link-secondary" data-cursor="pointer">
              Read Artist Note
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
