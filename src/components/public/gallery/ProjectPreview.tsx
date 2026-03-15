import Link from "next/link";

import ProjectPreviewHoverWebGL from "@/components/public/webgl/ProjectPreviewHoverWebGL";

export type HomeProjectPreviewItem = {
  id: string;
  slug: string;
  title: string;
  description: string;
  year: number;
  color: string;
  thumbnailUrl: string | null;
  artworkCount?: number;
};

type ProjectPreviewProps = {
  projects: HomeProjectPreviewItem[];
};

const getArtworkLabel = (artworkCount?: number) => {
  if (typeof artworkCount !== "number") {
    return "Archive count pending";
  }

  return artworkCount === 1 ? "1 work" : `${artworkCount} works`;
};

export function ProjectPreview({ projects }: ProjectPreviewProps) {
  return (
    <section data-testid="home-project-preview" className="relative scroll-mt-28">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="public-kicker">Preview Sequence</p>
          <h2 className="mt-4 font-[var(--font-public-display)] text-5xl leading-[0.9] tracking-[-0.05em] text-[var(--public-text)] sm:text-6xl lg:text-7xl">
            Published rooms,
            <br />
            ready to enter.
          </h2>
        </div>
        <p className="public-body-copy max-w-xl lg:text-right">
          Each room opens with its title, year, and collection count so the exhibition can be read
          as a clear museum sequence from the first glance.
        </p>
      </div>

      {projects.length > 0 ? (
        <div className="mt-10 grid gap-5 lg:grid-cols-2 xl:grid-cols-3">
          {projects.map((project) => (
            <article
              key={project.id}
              data-testid="project-preview-card"
              className="group relative min-h-[26rem] overflow-hidden rounded-[2rem] border border-[var(--public-border)] bg-[var(--public-surface)]"
            >
              <div aria-hidden className="absolute inset-0">
                {project.thumbnailUrl ? (
                  <div
                    className="absolute inset-0 bg-cover bg-center opacity-45 transition duration-500 group-hover:scale-105"
                    style={{ backgroundImage: `url(${project.thumbnailUrl})` }}
                  />
                ) : null}
                <div
                  className="absolute inset-0 opacity-95"
                  style={{
                    background: `linear-gradient(160deg, ${project.color}22 0%, rgba(10, 10, 10, 0.18) 35%, rgba(10, 10, 10, 0.96) 100%)`,
                  }}
                />
                <div className="absolute inset-0 bg-[linear-gradient(180deg,transparent,rgba(5,5,5,0.92))]" />
                <ProjectPreviewHoverWebGL accentColor={project.color} />
              </div>

              <div className="relative z-10 flex h-full flex-col justify-between px-6 py-6 sm:px-7 sm:py-7">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="public-index">{project.year}</p>
                    <p className="mt-3 max-w-[12rem] text-sm leading-7 text-[var(--public-muted-strong)]">
                      {getArtworkLabel(project.artworkCount)}
                    </p>
                  </div>
                  <div
                    aria-hidden
                    className="h-12 w-12 rounded-full border border-[var(--public-border)]"
                    style={{ backgroundColor: `${project.color}22` }}
                  />
                </div>

                <div>
                  <h3 className="font-[var(--font-public-display)] text-4xl leading-[0.92] tracking-[-0.04em] text-[var(--public-text)]">
                    {project.title}
                  </h3>
                  <p className="mt-4 text-sm leading-7 text-[var(--public-muted-strong)]">
                    {project.description}
                  </p>
                  <Link
                    href={`/exhibition/${project.slug}`}
                    className="mt-6 inline-flex items-center gap-3 text-sm font-medium uppercase tracking-[0.24em] text-[var(--public-text)] transition duration-300 group-hover:translate-x-1"
                    data-cursor="pointer"
                  >
                    View Room
                    <span aria-hidden>+</span>
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div
          data-testid="home-project-empty"
          className="public-panel mt-10 rounded-[2rem] border-dashed px-7 py-12 sm:px-10"
        >
          <p className="public-index">No published rooms yet</p>
          <p className="mt-4 font-[var(--font-public-display)] text-4xl leading-tight text-[var(--public-text)] sm:text-5xl">
            The preview wall is being held in quiet reserve.
          </p>
          <p className="mt-4 max-w-2xl text-sm leading-7 text-[var(--public-muted-strong)]">
            When the next room is published, its title, year, and first image will appear here as
            part of the museum sequence.
          </p>
        </div>
      )}
    </section>
  );
}

export default ProjectPreview;
