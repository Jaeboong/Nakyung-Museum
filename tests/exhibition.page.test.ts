import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, test, vi } from "vitest";

import { ProjectService } from "@/lib/services/ProjectService";
import type { ProjectDTO } from "@/types/project";

type ExhibitionPageModule = typeof import("@/app/(public)/exhibition/page");
type ProjectCardModule = typeof import("@/components/public/gallery/ProjectCard");

const loadExhibitionPageModule = async (): Promise<Partial<ExhibitionPageModule>> => {
  try {
    return await import("@/app/(public)/exhibition/page");
  } catch {
    return {};
  }
};

const loadProjectCardModule = async (): Promise<Partial<ProjectCardModule>> => {
  try {
    return await import("@/components/public/gallery/ProjectCard");
  } catch {
    return {};
  }
};

const createProjectFixture = (overrides: Partial<ProjectDTO> = {}): ProjectDTO => ({
  id: "project-1",
  slug: "blue-room",
  title: "Blue Room",
  description: "Layered paintings gathered into one quiet threshold.",
  year: 2026,
  color: "#6c7ea4",
  thumbnailUrl: "https://example.com/blue-room.webp",
  artworkCount: 4,
  order: 0,
  isPublished: true,
  createdAt: new Date("2026-03-14T00:00:00.000Z"),
  updatedAt: new Date("2026-03-14T00:00:00.000Z"),
  ...overrides,
});

describe("exhibition index page", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    globalThis.React = React;
  });

  test("requests published projects and renders only published exhibition cards", async () => {
    const pageModule = await loadExhibitionPageModule();

    expect(pageModule.default).toBeDefined();

    const listProjectsMock = vi.spyOn(ProjectService.prototype, "listProjects");
    listProjectsMock.mockResolvedValue([
      createProjectFixture(),
      createProjectFixture({
        id: "project-2",
        slug: "draft-room",
        title: "Draft Room",
        isPublished: false,
        order: 1,
      }),
      createProjectFixture({
        id: "project-3",
        slug: "sun-archive",
        title: "Sun Archive",
        description: "Photographic fragments arranged like a suspended catalog.",
        year: 2024,
        color: "#a46f43",
        artworkCount: undefined,
        order: 2,
      }),
    ]);

    const markup = renderToStaticMarkup(await pageModule.default?.());

    expect(listProjectsMock).toHaveBeenCalledWith(true);
    expect(markup.match(/data-testid="exhibition-project-card"/g)).toHaveLength(2);
    expect(markup).toContain("Blue Room");
    expect(markup).toContain("Sun Archive");
    expect(markup).not.toContain("Draft Room");
    expect(markup).toContain("4 works");
    expect(markup).toContain("Archive count pending");
  });

  test("renders an empty exhibition state when there are no published projects", async () => {
    const pageModule = await loadExhibitionPageModule();

    expect(pageModule.default).toBeDefined();

    const listProjectsMock = vi.spyOn(ProjectService.prototype, "listProjects");
    listProjectsMock.mockResolvedValue([]);

    const markup = renderToStaticMarkup(await pageModule.default?.());

    expect(listProjectsMock).toHaveBeenCalledWith(true);
    expect(markup).toContain('data-testid="exhibition-empty"');
    expect(markup).not.toContain('data-testid="exhibition-project-card"');
  });

  test("assigns a stable alternating desktop layout pattern to project cards", async () => {
    const projectCardModule = await loadProjectCardModule();

    expect(projectCardModule.ProjectCard).toBeDefined();

    const firstCardMarkup = renderToStaticMarkup(
      projectCardModule.ProjectCard?.({
        index: 0,
        project: createProjectFixture(),
      }) ?? null,
    );
    const secondCardMarkup = renderToStaticMarkup(
      projectCardModule.ProjectCard?.({
        index: 1,
        project: createProjectFixture({ id: "project-2", slug: "sun-archive", title: "Sun Archive" }),
      }) ?? null,
    );

    expect(firstCardMarkup).toContain('data-layout="media-start"');
    expect(secondCardMarkup).toContain('data-layout="media-end"');
    expect(firstCardMarkup).toContain('data-testid="exhibition-project-card"');
    expect(firstCardMarkup).toContain('href="/exhibition/blue-room"');
    expect(secondCardMarkup).toContain('href="/exhibition/sun-archive"');
  });
});
