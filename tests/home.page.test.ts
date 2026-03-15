import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, test, vi } from "vitest";

import { ProjectService } from "@/lib/services/ProjectService";
import type { ProjectDTO } from "@/types/project";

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

describe("public home page", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    globalThis.React = React;
  });

  test("maps published projects into preview cards on the landing page", async () => {
    const projects = [
      createProjectFixture(),
      createProjectFixture({
        id: "project-2",
        slug: "sun-archive",
        title: "Sun Archive",
        description: "Photographic fragments arranged like a suspended catalog.",
        year: 2024,
        color: "#a46f43",
        artworkCount: 7,
        order: 1,
      }),
    ];
    const listProjectsMock = vi.spyOn(ProjectService.prototype, "listProjects");
    listProjectsMock.mockResolvedValue(projects);

    const pageModule = await import("@/app/(public)/page");
    const markup = renderToStaticMarkup(await pageModule.default());

    expect(listProjectsMock).toHaveBeenCalledWith(true);
    expect(markup).toContain('data-testid="museum-hero-title"');
    expect(markup).toContain('data-testid="home-project-preview"');
    expect(markup).toContain('data-testid="home-footer"');
    expect(markup.match(/data-testid="project-preview-card"/g)).toHaveLength(2);
    expect(markup).toContain("Blue Room");
    expect(markup).toContain("Sun Archive");
    expect(markup).toContain("Layered paintings gathered into one quiet threshold.");
    expect(markup).toContain("Photographic fragments arranged like a suspended catalog.");
  });

  test("renders a graceful empty state when there are no published projects", async () => {
    const listProjectsMock = vi.spyOn(ProjectService.prototype, "listProjects");
    listProjectsMock.mockResolvedValue([]);

    const pageModule = await import("@/app/(public)/page");
    const markup = renderToStaticMarkup(await pageModule.default());

    expect(listProjectsMock).toHaveBeenCalledWith(true);
    expect(markup).toContain('data-testid="museum-hero-title"');
    expect(markup).toContain('data-testid="home-project-empty"');
    expect(markup).toContain('data-testid="home-footer"');
    expect(markup).not.toContain('data-testid="project-preview-card"');
  });
});
