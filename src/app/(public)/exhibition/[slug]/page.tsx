import { notFound } from "next/navigation";

import ArtworkCaption from "@/components/public/gallery/ArtworkCaption";
import ArtworkViewer from "@/components/public/gallery/ArtworkViewer";
import ProjectNav, { type ProjectNavItem } from "@/components/public/gallery/ProjectNav";
import { ArtworkService } from "@/lib/services/ArtworkService";
import { ProjectService } from "@/lib/services/ProjectService";
import type { ProjectDTO } from "@/types/project";

type ProjectDetailPageProps = {
  params: Promise<{
    slug: string;
  }>;
};

const toProjectNavItem = (project: ProjectDTO): ProjectNavItem => ({
  slug: project.slug,
  title: project.title,
  year: project.year,
  color: project.color,
});

const getArtworkLabel = (artworkCount: number) =>
  artworkCount === 1 ? "1 work in sequence" : `${artworkCount} works in sequence`;

export default async function ProjectDetailPage({ params }: ProjectDetailPageProps) {
  const { slug } = await params;
  const projectService = new ProjectService();
  const artworkService = new ArtworkService();
  const project = await projectService.getProjectBySlug(slug);

  if (!project || !project.isPublished) {
    notFound();
  }

  const artworks = await artworkService.listArtworksByProject(project.id);
  const publishedProjects = (await projectService.listProjects(true)).filter(
    (candidate) => candidate.isPublished,
  );
  const projectIndex = publishedProjects.findIndex((candidate) => candidate.id === project.id);

  const previousProject = projectIndex > 0 ? toProjectNavItem(publishedProjects[projectIndex - 1]) : null;
  const nextProject =
    projectIndex >= 0 && projectIndex < publishedProjects.length - 1
      ? toProjectNavItem(publishedProjects[projectIndex + 1])
      : null;

  return (
    <div className="px-5 pb-20 sm:px-8 lg:px-12 lg:pb-24">
      <div className="mx-auto flex max-w-7xl flex-col gap-10 lg:gap-14">
        <section className="grid gap-8 border-b border-[var(--public-border)] pb-10 pt-10 lg:grid-cols-[minmax(0,1.1fr)_minmax(18rem,0.9fr)] lg:items-end lg:gap-12 lg:pb-12 lg:pt-16">
          <div>
            <p className="public-kicker">Exhibition Room</p>
            <h1
              data-testid="project-detail-title"
              className="mt-5 font-[var(--font-public-display)] text-6xl leading-[0.88] tracking-[-0.055em] text-[var(--public-text)] sm:text-7xl lg:text-[6.5rem]"
            >
              {project.title}
            </h1>
            <p className="public-body-copy mt-6 max-w-3xl">{project.description}</p>
          </div>

          <aside className="public-panel relative overflow-hidden rounded-[2rem] px-6 py-7 sm:px-8 sm:py-9">
            <div
              aria-hidden
              className="absolute right-[-3rem] top-[-3rem] h-32 w-32 rounded-full blur-3xl"
              style={{ backgroundColor: `${project.color}30` }}
            />

            <div className="relative z-10 space-y-7">
              <p className="public-index">{project.slug}</p>

              <div className="grid gap-5 border-t border-[var(--public-border)] pt-6 sm:grid-cols-2 sm:gap-6">
                <div>
                  <p className="public-index">Year</p>
                  <p className="mt-3 text-sm leading-7 text-[var(--public-text)]">{project.year}</p>
                </div>
                <div>
                  <p className="public-index">Collection</p>
                  <p className="mt-3 text-sm leading-7 text-[var(--public-text)]">
                    {getArtworkLabel(artworks.length)}
                  </p>
                </div>
              </div>
            </div>
          </aside>
        </section>

        {artworks.length > 0 ? (
          <div className="flex flex-col gap-12 lg:gap-16">
            {artworks.map((artwork, index) => (
              <section
                key={artwork.id}
                data-sequence={index + 1}
                className={`flex flex-col gap-6 lg:gap-8 ${index % 2 === 0 ? "lg:mr-12" : "lg:ml-12"}`}
              >
                <ArtworkViewer
                  accentColor={project.color}
                  imageUrl={artwork.imageUrl}
                  index={index}
                  title={artwork.title}
                />
                <ArtworkCaption
                  description={artwork.description}
                  dimensions={artwork.dimensions}
                  index={index}
                  medium={artwork.medium}
                  title={artwork.title}
                  year={artwork.year}
                />
              </section>
            ))}
          </div>
        ) : (
          <section className="public-panel rounded-[2rem] border-dashed px-6 py-12 text-center sm:px-8">
            <p className="public-index">No artworks yet</p>
            <p className="mt-4 text-sm leading-8 text-[var(--public-muted-strong)]">
              This published room is ready, but the artwork sequence has not been filled in yet.
            </p>
          </section>
        )}

        <ProjectNav nextProject={nextProject} previousProject={previousProject} />
      </div>
    </div>
  );
}
