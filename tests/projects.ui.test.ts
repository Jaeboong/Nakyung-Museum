import { describe, expect, test } from "vitest";

import type { ProjectDTO } from "@/types/project";

type ProjectUiModule = typeof import("@/components/admin/projectUi");

const loadProjectUiModule = async (): Promise<Partial<ProjectUiModule>> => {
  try {
    return await import("@/components/admin/projectUi");
  } catch {
    return {};
  }
};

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
  createdAt: new Date("2026-03-14T00:00:00.000Z"),
  updatedAt: new Date("2026-03-14T00:00:00.000Z"),
  ...overrides,
});

describe("project admin ui helpers", () => {
  test("createProjectFormDraft returns empty defaults for create mode", async () => {
    const projectUiModule = await loadProjectUiModule();

    expect(projectUiModule.createProjectFormDraft).toBeDefined();

    expect(projectUiModule.createProjectFormDraft?.()).toEqual({
      title: "",
      slug: "",
      description: "",
      year: String(new Date().getFullYear()),
      color: "#111827",
      thumbnailUrl: "",
      isPublished: false,
    });
  });

  test("syncSlugWithTitle updates slug until the user manually edits it", async () => {
    const projectUiModule = await loadProjectUiModule();

    expect(projectUiModule.syncSlugWithTitle).toBeDefined();

    expect(
      projectUiModule.syncSlugWithTitle?.({
        nextTitle: "Blue Room Study",
        currentSlug: "",
        isSlugDirty: false,
      }),
    ).toEqual({
      slug: "blue-room-study",
      isSlugDirty: false,
    });

    expect(
      projectUiModule.syncSlugWithTitle?.({
        nextTitle: "Blue Room Study",
        currentSlug: "custom-slug",
        isSlugDirty: true,
      }),
    ).toEqual({
      slug: "custom-slug",
      isSlugDirty: true,
    });
  });

  test("reorderProjects moves a dragged project before the drop target", async () => {
    const projectUiModule = await loadProjectUiModule();

    expect(projectUiModule.reorderProjects).toBeDefined();

    const reordered = projectUiModule.reorderProjects?.(
      [
        createProjectFixture({ id: "project-1", order: 0 }),
        createProjectFixture({ id: "project-2", order: 1, slug: "second", title: "Second" }),
        createProjectFixture({ id: "project-3", order: 2, slug: "third", title: "Third" }),
      ],
      "project-3",
      "project-1",
    );

    expect(reordered?.map((project) => project.id)).toEqual([
      "project-3",
      "project-1",
      "project-2",
    ]);
    expect(reordered?.map((project) => project.order)).toEqual([0, 1, 2]);
  });
});
