import Link from "next/link";

export type ExhibitionProjectItem = {
  id: string;
  slug: string;
  title: string;
  description: string;
  year: number;
  color: string;
  thumbnailUrl: string | null;
  artworkCount?: number;
};

type ProjectCardProps = {
  index: number;
  project: ExhibitionProjectItem;
};

const getArtworkLabel = (artworkCount?: number) => {
  if (typeof artworkCount !== "number") {
    return "Archive count pending";
  }

  return artworkCount === 1 ? "1 work" : `${artworkCount} works`;
};

const getLayout = (index: number) => (index % 2 === 0 ? "media-start" : "media-end");

export function ProjectCard({ index, project }: ProjectCardProps) {
  const layout = getLayout(index);
  const mediaOrderClass = layout === "media-start" ? "lg:order-1" : "lg:order-2";
  const contentOrderClass = layout === "media-start" ? "lg:order-2" : "lg:order-1";

  return (
    <article
      data-layout={layout}
      data-testid="exhibition-project-card"
      className="group relative overflow-hidden rounded-[2.5rem] border border-[var(--public-border)] bg-[var(--public-surface)] p-3 shadow-[var(--public-shadow)] backdrop-blur-xl sm:p-4"
    >
      <div aria-hidden className="absolute inset-0">
        <div
          className="absolute inset-0 opacity-95"
          style={{
            background: `linear-gradient(140deg, ${project.color}24 0%, rgba(10, 10, 10, 0.2) 34%, rgba(7, 7, 7, 0.98) 100%)`,
          }}
        />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(255,255,255,0.03),transparent_28%,rgba(0,0,0,0.34)_100%)]" />
      </div>

      <div className="relative z-10 grid gap-4 lg:grid-cols-12 lg:items-stretch lg:gap-5">
        <div
          className={`${mediaOrderClass} relative min-h-[24rem] overflow-hidden rounded-[2rem] border border-[var(--public-border)] bg-[var(--public-surface-strong)] lg:col-span-7`}
        >
          <div aria-hidden className="absolute inset-0">
            {project.thumbnailUrl ? (
              <div
                className="absolute inset-0 bg-cover bg-center opacity-65 transition duration-500 group-hover:scale-[1.03]"
                style={{ backgroundImage: `url(${project.thumbnailUrl})` }}
              />
            ) : null}
            <div
              className="absolute inset-0"
              style={{
                background: `linear-gradient(160deg, ${project.color}36 0%, rgba(12, 12, 12, 0.12) 38%, rgba(10, 10, 10, 0.82) 100%)`,
              }}
            />
            <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(255,255,255,0.04),transparent_34%,rgba(0,0,0,0.44)_100%)]" />
          </div>

          <div className="relative flex h-full flex-col justify-between px-6 py-6 sm:px-8 sm:py-8">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="public-kicker">Project Sequence</p>
                <p className="public-index mt-3">{String(index + 1).padStart(2, "0")}</p>
              </div>
              <div
                aria-hidden
                className="h-12 w-12 rounded-full border border-[var(--public-border)]"
                style={{ backgroundColor: `${project.color}2b` }}
              />
            </div>

            <div>
              <p className="public-index">{project.year}</p>
              <h2 className="mt-4 max-w-[16rem] font-[var(--font-public-display)] text-5xl leading-[0.9] tracking-[-0.05em] text-[var(--public-text)] sm:text-6xl">
                {project.title}
              </h2>
            </div>
          </div>
        </div>

        <div
          className={`${contentOrderClass} public-panel flex min-h-[24rem] flex-col justify-between rounded-[2rem] px-6 py-6 sm:px-8 sm:py-8 lg:col-span-5`}
        >
          <div>
            <p className="public-kicker">Curatorial Note</p>
            <p className="mt-5 text-sm leading-7 text-[var(--public-muted-strong)]">
              {project.description}
            </p>
          </div>

          <div className="mt-8 border-t border-[var(--public-border)] pt-6">
            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <p className="public-index">Year</p>
                <p className="mt-3 text-sm leading-7 text-[var(--public-text)]">{project.year}</p>
              </div>
              <div>
                <p className="public-index">Collection</p>
                <p className="mt-3 text-sm leading-7 text-[var(--public-text)]">
                  {getArtworkLabel(project.artworkCount)}
                </p>
              </div>
            </div>

            <Link
              href={`/exhibition/${project.slug}`}
              className="mt-8 inline-flex items-center gap-3 text-sm font-medium uppercase tracking-[0.24em] text-[var(--public-text)] transition duration-300 group-hover:translate-x-1"
              data-cursor="pointer"
            >
              Enter Room
              <span aria-hidden>+</span>
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}

export default ProjectCard;
