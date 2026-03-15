import {
  type ExhibitionProjectItem,
  ProjectCard,
} from "@/components/public/gallery/ProjectCard";
import { ProjectService } from "@/lib/services/ProjectService";
import type { ProjectDTO } from "@/types/project";

export const dynamic = "force-dynamic";

const toExhibitionProject = (project: ProjectDTO): ExhibitionProjectItem => ({
  id: project.id,
  slug: project.slug,
  title: project.title,
  description: project.description,
  year: project.year,
  color: project.color,
  thumbnailUrl: project.thumbnailUrl,
  artworkCount: project.artworkCount,
});

export default async function ExhibitionPage() {
  const projectService = new ProjectService();
  const projects = (await projectService.listProjects(true))
    .filter((project) => project.isPublished)
    .map(toExhibitionProject);

  return (
    <div className="px-5 pb-20 sm:px-8 lg:px-12 lg:pb-24">
      <div className="mx-auto flex max-w-7xl flex-col gap-12 lg:gap-14">
        <section className="grid gap-8 border-b border-[var(--public-border)] pb-10 pt-10 lg:grid-cols-[minmax(0,1.15fr)_minmax(20rem,0.85fr)] lg:items-end lg:gap-12 lg:pb-12 lg:pt-16">
          <div>
            <p className="public-kicker">Exhibition Index</p>
            <h1 className="mt-5 font-[var(--font-public-display)] text-6xl leading-[0.88] tracking-[-0.055em] text-[var(--public-text)] sm:text-7xl lg:text-[6.5rem]">
              Published rooms,
              <br />
              arranged in sequence.
            </h1>
          </div>

          <p className="public-body-copy max-w-2xl lg:justify-self-end lg:text-right">
            Each published room is hung in sequence with its curatorial note, year, and collection
            count so the exhibition reads as one continuous museum route.
          </p>
        </section>

        {projects.length > 0 ? (
          <section className="flex flex-col gap-8 lg:gap-10">
            {projects.map((project, index) => (
              <ProjectCard key={project.id} index={index} project={project} />
            ))}
          </section>
        ) : (
          <section
            data-testid="exhibition-empty"
            className="public-panel rounded-[2.5rem] border-dashed px-7 py-14 sm:px-10 sm:py-16"
          >
            <p className="public-index">No published rooms yet</p>
            <h2 className="mt-5 font-[var(--font-public-display)] text-5xl leading-[0.95] tracking-[-0.05em] text-[var(--public-text)] sm:text-6xl">
              The next rooms are being prepared.
            </h2>
            <p className="mt-5 max-w-3xl text-sm leading-8 text-[var(--public-muted-strong)]">
              When the next project is released, this corridor will reopen with its year,
              collection count, and direct handoff into the room.
            </p>
          </section>
        )}
      </div>
    </div>
  );
}
