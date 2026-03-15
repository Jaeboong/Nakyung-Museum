import Footer from "@/components/public/gallery/Footer";
import HeroSection from "@/components/public/gallery/HeroSection";
import {
  type HomeProjectPreviewItem,
  ProjectPreview,
} from "@/components/public/gallery/ProjectPreview";
import { ProjectService } from "@/lib/services/ProjectService";
import type { ProjectDTO } from "@/types/project";

export const dynamic = "force-dynamic";

const toHomeProjectPreview = (project: ProjectDTO): HomeProjectPreviewItem => ({
  id: project.id,
  slug: project.slug,
  title: project.title,
  description: project.description,
  year: project.year,
  color: project.color,
  thumbnailUrl: project.thumbnailUrl,
  artworkCount: project.artworkCount,
});

export default async function PublicHomePage() {
  const projectService = new ProjectService();
  const projects = (await projectService.listProjects(true)).map(toHomeProjectPreview);

  return (
    <div className="px-5 pb-20 sm:px-8 lg:px-12 lg:pb-24">
      <div className="mx-auto flex max-w-7xl flex-col gap-18 lg:gap-24">
        <HeroSection leadProject={projects[0]} />
        <ProjectPreview projects={projects} />
        <Footer />
      </div>
    </div>
  );
}
