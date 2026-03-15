import { asc, eq, inArray } from "drizzle-orm";

import { db } from "@/lib/db/client";
import { artworks, projects } from "@/lib/db/schema";
import type {
  CreateProjectInput,
  ProjectDTO,
  UpdateProjectInput,
} from "@/types/project";

import type { IProjectRepository } from "./interfaces";

const mapProject = (
  project: typeof projects.$inferSelect,
  artworkCount = 0,
): ProjectDTO => ({
  id: project.id,
  slug: project.slug,
  title: project.title,
  description: project.description,
  year: project.year,
  color: project.color,
  thumbnailUrl: project.thumbnailUrl ?? null,
  order: project.order,
  isPublished: project.isPublished,
  artworkCount,
  createdAt: project.createdAt,
  updatedAt: project.updatedAt,
});

const countArtworksByProjectId = (rows: Array<{ projectId: string }>): Map<string, number> => {
  const counts = new Map<string, number>();

  for (const row of rows) {
    counts.set(row.projectId, (counts.get(row.projectId) ?? 0) + 1);
  }

  return counts;
};

export class ProjectRepository implements IProjectRepository {
  async findAll(publishedOnly = false): Promise<ProjectDTO[]> {
    const baseQuery = db.select().from(projects);
    const rows = publishedOnly
      ? await baseQuery
          .where(eq(projects.isPublished, true))
          .orderBy(asc(projects.order), asc(projects.createdAt))
      : await baseQuery.orderBy(asc(projects.order), asc(projects.createdAt));

    if (rows.length === 0) {
      return [];
    }

    const artworkRows = await db
      .select({ projectId: artworks.projectId })
      .from(artworks)
      .where(inArray(artworks.projectId, rows.map((project) => project.id)));
    const artworkCounts = countArtworksByProjectId(artworkRows);

    return rows.map((project) => mapProject(project, artworkCounts.get(project.id) ?? 0));
  }

  async findBySlug(slug: string): Promise<ProjectDTO | null> {
    const [project] = await db
      .select()
      .from(projects)
      .where(eq(projects.slug, slug))
      .limit(1);

    if (!project) {
      return null;
    }

    const artworkRows = await db
      .select({ projectId: artworks.projectId })
      .from(artworks)
      .where(eq(artworks.projectId, project.id));

    return mapProject(project, artworkRows.length);
  }

  async findById(id: string): Promise<ProjectDTO | null> {
    const [project] = await db
      .select()
      .from(projects)
      .where(eq(projects.id, id))
      .limit(1);

    if (!project) {
      return null;
    }

    const artworkRows = await db
      .select({ projectId: artworks.projectId })
      .from(artworks)
      .where(eq(artworks.projectId, project.id));

    return mapProject(project, artworkRows.length);
  }

  async create(input: CreateProjectInput): Promise<ProjectDTO> {
    const [project] = await db.insert(projects).values(input).returning();

    return mapProject(project);
  }

  async update(id: string, input: UpdateProjectInput): Promise<ProjectDTO> {
    const [project] = await db
      .update(projects)
      .set({ ...input, updatedAt: new Date() })
      .where(eq(projects.id, id))
      .returning();

    if (!project) {
      throw new Error(`Project not found: ${id}`);
    }

    return mapProject(project);
  }

  async delete(id: string): Promise<void> {
    await db.delete(projects).where(eq(projects.id, id));
  }

  async reorder(ids: string[]): Promise<void> {
    await db.transaction(async (tx) => {
      for (const [index, id] of ids.entries()) {
        await tx
          .update(projects)
          .set({ order: index, updatedAt: new Date() })
          .where(eq(projects.id, id));
      }
    });
  }
}
