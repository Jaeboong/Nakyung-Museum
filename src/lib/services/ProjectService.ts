import { ProjectRepository } from "@/lib/repositories/ProjectRepository";
import type { IProjectRepository } from "@/lib/repositories/interfaces";
import type {
  CreateProjectInput,
  ProjectDTO,
  UpdateProjectInput,
} from "@/types/project";

const normalizeCreateProjectInput = (
  input: CreateProjectInput,
): CreateProjectInput => ({
  title: input.title.trim(),
  slug: input.slug.trim(),
  description: input.description.trim(),
  year: input.year,
  color: input.color.trim(),
});

const normalizeUpdateProjectInput = (
  input: UpdateProjectInput,
): UpdateProjectInput => ({
  ...input,
  title: input.title?.trim(),
  slug: input.slug?.trim(),
  description: input.description?.trim(),
  color: input.color?.trim(),
});

const INVALID_PROJECT_ORDER_ERROR = "Invalid project order payload";

export class ProjectService {
  constructor(private readonly repository: IProjectRepository = new ProjectRepository()) {}

  async listProjects(publishedOnly = false): Promise<ProjectDTO[]> {
    return this.repository.findAll(publishedOnly);
  }

  async getProjectBySlug(slug: string): Promise<ProjectDTO | null> {
    return this.repository.findBySlug(slug);
  }

  async getProjectById(id: string): Promise<ProjectDTO | null> {
    return this.repository.findById(id);
  }

  async createProject(input: CreateProjectInput): Promise<ProjectDTO> {
    return this.repository.create(normalizeCreateProjectInput(input));
  }

  async updateProject(id: string, input: UpdateProjectInput): Promise<ProjectDTO> {
    return this.repository.update(id, normalizeUpdateProjectInput(input));
  }

  async deleteProject(id: string): Promise<void> {
    await this.repository.delete(id);
  }

  async reorderProjects(ids: string[]): Promise<void> {
    const uniqueIds = new Set(ids);

    if (uniqueIds.size !== ids.length) {
      throw new Error(INVALID_PROJECT_ORDER_ERROR);
    }

    const projects = await this.repository.findAll();

    if (projects.length !== ids.length) {
      throw new Error(INVALID_PROJECT_ORDER_ERROR);
    }

    const projectIds = new Set(projects.map((project) => project.id));

    if (ids.some((id) => !projectIds.has(id))) {
      throw new Error(INVALID_PROJECT_ORDER_ERROR);
    }

    await this.repository.reorder(ids);
  }
}
