import { describe, expect, test, vi } from "vitest";

import type { IProjectRepository } from "@/lib/repositories/interfaces";
import { ProjectService } from "@/lib/services/ProjectService";
import type { ProjectDTO } from "@/types/project";

const createProjectFixture = (overrides: Partial<ProjectDTO> = {}): ProjectDTO => ({
  id: "project-1",
  slug: "blue-room",
  title: "Blue Room",
  description: "Layered installation",
  year: 2026,
  color: "#12ABef",
  thumbnailUrl: null,
  order: 0,
  isPublished: false,
  artworkCount: 0,
  createdAt: new Date("2026-03-14T00:00:00.000Z"),
  updatedAt: new Date("2026-03-14T00:00:00.000Z"),
  ...overrides,
});

const createRepository = (overrides: Partial<IProjectRepository> = {}): IProjectRepository => ({
  findAll: vi.fn().mockResolvedValue([]),
  findBySlug: vi.fn().mockResolvedValue(null),
  findById: vi.fn().mockResolvedValue(null),
  create: vi.fn(),
  update: vi.fn(),
  delete: vi.fn(),
  reorder: vi.fn().mockResolvedValue(undefined),
  ...overrides,
});

describe("ProjectService reorder validation", () => {
  test("reorderProjects rejects duplicate project ids", async () => {
    const repository = createRepository({
      findAll: vi.fn().mockResolvedValue([
        createProjectFixture(),
        createProjectFixture({ id: "project-2", slug: "red-room", title: "Red Room", order: 1 }),
      ]),
    });
    const service = new ProjectService(repository);

    await expect(service.reorderProjects(["project-1", "project-1"])).rejects.toThrow(
      "Invalid project order payload",
    );
    expect(repository.reorder).not.toHaveBeenCalled();
  });

  test("reorderProjects rejects incomplete project lists", async () => {
    const repository = createRepository({
      findAll: vi.fn().mockResolvedValue([
        createProjectFixture(),
        createProjectFixture({ id: "project-2", slug: "red-room", title: "Red Room", order: 1 }),
      ]),
    });
    const service = new ProjectService(repository);

    await expect(service.reorderProjects(["project-2"])).rejects.toThrow(
      "Invalid project order payload",
    );
    expect(repository.reorder).not.toHaveBeenCalled();
  });

  test("reorderProjects persists a complete unique project order", async () => {
    const repository = createRepository({
      findAll: vi.fn().mockResolvedValue([
        createProjectFixture(),
        createProjectFixture({ id: "project-2", slug: "red-room", title: "Red Room", order: 1 }),
      ]),
    });
    const service = new ProjectService(repository);

    await expect(service.reorderProjects(["project-2", "project-1"])).resolves.toBeUndefined();
    expect(repository.reorder).toHaveBeenCalledWith(["project-2", "project-1"]);
  });
});
