import { generateProjectSlug } from "@/lib/projects/projectAdmin";
import type { ProjectDTO } from "@/types/project";

export type ProjectFormDraft = {
  title: string;
  slug: string;
  description: string;
  year: string;
  color: string;
  thumbnailUrl: string;
  isPublished: boolean;
};

export type ProjectFormErrors = Partial<Record<keyof ProjectFormDraft | "form", string>>;

export const createProjectFormDraft = (project?: ProjectDTO): ProjectFormDraft => {
  if (!project) {
    return {
      title: "",
      slug: "",
      description: "",
      year: String(new Date().getFullYear()),
      color: "#111827",
      thumbnailUrl: "",
      isPublished: false,
    };
  }

  return {
    title: project.title,
    slug: project.slug,
    description: project.description,
    year: String(project.year),
    color: project.color,
    thumbnailUrl: project.thumbnailUrl ?? "",
    isPublished: project.isPublished,
  };
};

type SyncSlugParams = {
  nextTitle: string;
  currentSlug: string;
  isSlugDirty: boolean;
};

export const syncSlugWithTitle = ({
  nextTitle,
  currentSlug,
  isSlugDirty,
}: SyncSlugParams) => {
  if (isSlugDirty) {
    return {
      slug: currentSlug,
      isSlugDirty,
    };
  }

  return {
    slug: generateProjectSlug(nextTitle),
    isSlugDirty,
  };
};

export const normalizeManualSlug = (value: string) => generateProjectSlug(value);

export const reorderProjects = (
  projects: ProjectDTO[],
  activeId: string,
  overId: string,
): ProjectDTO[] => {
  if (activeId === overId) {
    return projects;
  }

  const activeIndex = projects.findIndex((project) => project.id === activeId);
  const overIndex = projects.findIndex((project) => project.id === overId);

  if (activeIndex < 0 || overIndex < 0) {
    return projects;
  }

  const nextProjects = [...projects];
  const [activeProject] = nextProjects.splice(activeIndex, 1);
  nextProjects.splice(overIndex, 0, activeProject);

  return nextProjects.map((project, index) => ({
    ...project,
    order: index,
  }));
};
