import { beforeEach, describe, expect, test, vi } from "vitest";

import { projects } from "@/lib/db/schema";

const queryResults: unknown[] = [];

const createQueryBuilder = () => {
  const builder = Promise.resolve().then(() => queryResults.shift()) as Promise<unknown> & {
    from: ReturnType<typeof vi.fn>;
    where: ReturnType<typeof vi.fn>;
    orderBy: ReturnType<typeof vi.fn>;
    limit: ReturnType<typeof vi.fn>;
  };

  builder.from = vi.fn(() => builder);
  builder.where = vi.fn(() => builder);
  builder.orderBy = vi.fn(() => builder);
  builder.limit = vi.fn(() => builder);

  return builder;
};

const selectMock = vi.fn(() => createQueryBuilder());

vi.mock("@/lib/db/client", () => ({
  db: {
    select: selectMock,
  },
}));

const createProjectRow = (overrides: Partial<typeof projects.$inferSelect> = {}): typeof projects.$inferSelect => ({
  id: "project-1",
  slug: "blue-room",
  title: "Blue Room",
  description: "Layered installation",
  year: 2026,
  color: "#12ABef",
  thumbnailUrl: null,
  order: 0,
  isPublished: true,
  createdAt: new Date("2026-03-14T00:00:00.000Z"),
  updatedAt: new Date("2026-03-14T00:00:00.000Z"),
  ...overrides,
});

describe("ProjectRepository", () => {
  beforeEach(() => {
    queryResults.length = 0;
    selectMock.mockClear();
    vi.resetModules();
  });

  test("findAll returns runtime artwork counts for each project", async () => {
    const projectRows = [
      createProjectRow(),
      createProjectRow({ id: "project-2", slug: "red-room", title: "Red Room", order: 1 }),
    ];

    queryResults.push(projectRows, [
      { projectId: "project-1" },
      { projectId: "project-1" },
      { projectId: "project-2" },
    ]);

    const { ProjectRepository } = await import("@/lib/repositories/ProjectRepository");
    const repository = new ProjectRepository();

    const result = await repository.findAll(true);

    expect(result).toMatchObject([
      { id: "project-1", artworkCount: 2 },
      { id: "project-2", artworkCount: 1 },
    ]);
  });

  test("findBySlug and findById include artworkCount for single-project lookups", async () => {
    queryResults.push([createProjectRow()], [{ id: "artwork-1" }, { id: "artwork-2" }]);
    queryResults.push([createProjectRow()], [{ id: "artwork-3" }]);

    const { ProjectRepository } = await import("@/lib/repositories/ProjectRepository");
    const repository = new ProjectRepository();

    await expect(repository.findBySlug("blue-room")).resolves.toMatchObject({
      id: "project-1",
      artworkCount: 2,
    });

    await expect(repository.findById("project-1")).resolves.toMatchObject({
      id: "project-1",
      artworkCount: 1,
    });
  });
});
