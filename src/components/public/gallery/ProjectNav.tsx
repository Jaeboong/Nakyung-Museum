import Link from "next/link";

export type ProjectNavItem = {
  slug: string;
  title: string;
  year: number;
  color: string;
};

type ProjectNavProps = {
  previousProject: ProjectNavItem | null;
  nextProject: ProjectNavItem | null;
};

const NAV_CARD_CLASS =
  "group relative overflow-hidden rounded-[2rem] border border-[var(--public-border)] px-6 py-6 transition duration-300 hover:border-[var(--public-border-strong)] sm:px-8 sm:py-8";

export default function ProjectNav({ previousProject, nextProject }: ProjectNavProps) {
  const projects = [
    previousProject
      ? { item: previousProject, label: "Previous Project", align: "start" as const }
      : null,
    nextProject ? { item: nextProject, label: "Next Project", align: "end" as const } : null,
  ].filter(
    (
      entry,
    ): entry is { item: ProjectNavItem; label: "Previous Project" | "Next Project"; align: "start" | "end" } =>
      entry !== null,
  );

  return (
    <section data-testid="project-nav" className="pb-10 lg:pb-16">
      <div className="flex flex-col gap-4 border-t border-[var(--public-border)] pt-8 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="public-kicker">Project Handoff</p>
          <h2 className="mt-4 font-[var(--font-public-display)] text-4xl leading-[0.94] tracking-[-0.045em] text-[var(--public-text)] sm:text-5xl">
            Continue through the exhibition sequence.
          </h2>
        </div>

        <p className="max-w-2xl text-sm leading-8 text-[var(--public-muted-strong)] lg:text-right">
          Published rooms stay linked in a single reading path so the archive can keep moving
          without redirecting or breaking the viewing rhythm.
        </p>
      </div>

      {projects.length > 0 ? (
        <div className="mt-8 grid gap-5 lg:grid-cols-2">
          {projects.map(({ item, label, align }) => (
            <Link
              key={item.slug}
              href={`/exhibition/${item.slug}`}
              className={`${NAV_CARD_CLASS} ${align === "end" ? "lg:text-right" : ""}`}
              data-cursor="pointer"
            >
              <div
                aria-hidden
                className="absolute inset-0 opacity-95"
                style={{
                  background: `linear-gradient(160deg, ${item.color}20 0%, rgba(10, 10, 10, 0.18) 38%, rgba(10, 10, 10, 0.96) 100%)`,
                }}
              />
              <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(255,255,255,0.03),transparent_28%,rgba(0,0,0,0.32)_100%)]" />

              <div className="relative z-10">
                <p className="public-index">{label}</p>
                <h3 className="mt-4 font-[var(--font-public-display)] text-4xl leading-[0.92] tracking-[-0.045em] text-[var(--public-text)] sm:text-5xl">
                  {item.title}
                </h3>
                <p className="mt-4 text-sm uppercase tracking-[0.24em] text-[var(--public-muted-strong)]">
                  {item.year}
                </p>
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <div className="public-panel mt-8 rounded-[2rem] border-dashed px-6 py-10 sm:px-8">
          <p className="public-index">End of sequence</p>
          <p className="mt-4 text-sm leading-8 text-[var(--public-muted-strong)]">
            This room currently stands alone in the published sequence. Additional published
            projects will appear here automatically as the archive grows.
          </p>
        </div>
      )}
    </section>
  );
}
