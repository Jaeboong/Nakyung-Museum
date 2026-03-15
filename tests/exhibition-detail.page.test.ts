import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, test, vi } from "vitest";

import { ArtworkService } from "@/lib/services/ArtworkService";
import { ProjectService } from "@/lib/services/ProjectService";
import type { ArtworkDTO } from "@/types/artwork";
import type { ProjectDTO } from "@/types/project";

const { notFoundMock } = vi.hoisted(() => ({
  notFoundMock: vi.fn(() => {
    throw new Error("NEXT_NOT_FOUND");
  }),
}));

const PROJECT_DETAIL_PAGE_MODULE_PATH = "@/app/(public)/exhibition/[slug]/page";

vi.mock("next/navigation", () => ({
  notFound: notFoundMock,
}));

type ProjectDetailPageModule = {
  default: (props: { params: Promise<{ slug: string }> }) => Promise<React.ReactElement>;
};

const loadProjectDetailPageModule = async (): Promise<Partial<ProjectDetailPageModule>> => {
  try {
    return await import(PROJECT_DETAIL_PAGE_MODULE_PATH);
  } catch {
    return {};
  }
};

const createProjectFixture = (overrides: Partial<ProjectDTO> = {}): ProjectDTO => ({
  id: "project-2",
  slug: "blue-room",
  title: "Blue Room",
  description: "Layered paintings gathered into one quiet threshold.",
  year: 2026,
  color: "#6c7ea4",
  thumbnailUrl: "https://example.com/blue-room.webp",
  artworkCount: 3,
  order: 1,
  isPublished: true,
  createdAt: new Date("2026-03-14T00:00:00.000Z"),
  updatedAt: new Date("2026-03-14T00:00:00.000Z"),
  ...overrides,
});

const createArtworkFixture = (overrides: Partial<ArtworkDTO> = {}): ArtworkDTO => ({
  id: "artwork-1",
  projectId: "project-2",
  title: "Nocturne Study",
  medium: "Oil on canvas",
  dimensions: "130 x 97 cm",
  year: 2024,
  imageUrl: "https://example.com/nocturne-study.webp",
  thumbnailUrl: "https://example.com/nocturne-study-thumb.webp",
  description: "A dim edge of light held against deep blue.",
  order: 0,
  createdAt: new Date("2026-03-14T00:00:00.000Z"),
  updatedAt: new Date("2026-03-14T00:00:00.000Z"),
  ...overrides,
});

describe("project detail page", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    notFoundMock.mockClear();
    globalThis.React = React;
  });

  test("resolves a published slug and renders the required stable selectors", async () => {
    const pageModule = await loadProjectDetailPageModule();

    expect(pageModule.default).toBeDefined();

    const renderPage = pageModule.default;

    if (!renderPage) {
      throw new Error("project detail page module is missing");
    }

    const getProjectBySlugMock = vi.spyOn(ProjectService.prototype, "getProjectBySlug");
    const listProjectsMock = vi.spyOn(ProjectService.prototype, "listProjects");
    const listArtworksByProjectMock = vi.spyOn(ArtworkService.prototype, "listArtworksByProject");

    getProjectBySlugMock.mockResolvedValue(createProjectFixture());
    listProjectsMock.mockResolvedValue([createProjectFixture()]);
    listArtworksByProjectMock.mockResolvedValue([
      createArtworkFixture(),
      createArtworkFixture({
        id: "artwork-2",
        title: "Glass Horizon",
        imageUrl: "https://example.com/glass-horizon.webp",
        thumbnailUrl: null,
        description: "Reflected color slipping across a quiet pane.",
        order: 1,
      }),
    ]);

    const markup = renderToStaticMarkup(
      await renderPage({
        params: Promise.resolve({ slug: "blue-room" }),
      }),
    );

    expect(getProjectBySlugMock).toHaveBeenCalledWith("blue-room");
    expect(listProjectsMock).toHaveBeenCalledWith(true);
    expect(listArtworksByProjectMock).toHaveBeenCalledWith("project-2");
    expect(markup).toContain('data-testid="project-detail-title"');
    expect(markup.match(/data-testid="artwork-viewer"/g)).toHaveLength(2);
    expect(markup.match(/data-testid="artwork-caption"/g)).toHaveLength(2);
    expect(markup).toContain('data-testid="project-nav"');
    expect(markup).toContain("Blue Room");
  });

  test.each([
    {
      label: "missing",
      project: null,
    },
    {
      label: "unpublished",
      project: createProjectFixture({ isPublished: false }),
    },
  ])("returns not found for a $label slug", async ({ project }) => {
    const pageModule = await loadProjectDetailPageModule();

    expect(pageModule.default).toBeDefined();

    const renderPage = pageModule.default;

    if (!renderPage) {
      throw new Error("project detail page module is missing");
    }

    const getProjectBySlugMock = vi.spyOn(ProjectService.prototype, "getProjectBySlug");
    const listProjectsMock = vi.spyOn(ProjectService.prototype, "listProjects");
    const listArtworksByProjectMock = vi.spyOn(ArtworkService.prototype, "listArtworksByProject");

    getProjectBySlugMock.mockResolvedValue(project);

    await expect(
      renderPage({
        params: Promise.resolve({ slug: "missing-room" }),
      }),
    ).rejects.toThrow("NEXT_NOT_FOUND");

    expect(notFoundMock).toHaveBeenCalledTimes(1);
    expect(listProjectsMock).not.toHaveBeenCalled();
    expect(listArtworksByProjectMock).not.toHaveBeenCalled();
  });

  test("keeps artworks in the exact order returned by the service", async () => {
    const pageModule = await loadProjectDetailPageModule();

    expect(pageModule.default).toBeDefined();

    const renderPage = pageModule.default;

    if (!renderPage) {
      throw new Error("project detail page module is missing");
    }

    vi.spyOn(ProjectService.prototype, "getProjectBySlug").mockResolvedValue(createProjectFixture());
    vi.spyOn(ProjectService.prototype, "listProjects").mockResolvedValue([createProjectFixture()]);
    vi.spyOn(ArtworkService.prototype, "listArtworksByProject").mockResolvedValue([
      createArtworkFixture({ id: "artwork-3", title: "Third Arrival", order: 2 }),
      createArtworkFixture({ id: "artwork-1", title: "First Arrival", order: 0 }),
      createArtworkFixture({ id: "artwork-2", title: "Second Arrival", order: 1 }),
    ]);

    const markup = renderToStaticMarkup(
      await renderPage({
        params: Promise.resolve({ slug: "blue-room" }),
      }),
    );

    expect(markup.indexOf("Third Arrival")).toBeLessThan(markup.indexOf("First Arrival"));
    expect(markup.indexOf("First Arrival")).toBeLessThan(markup.indexOf("Second Arrival"));
  });

  test("maps previous and next project links from the published project sequence", async () => {
    const pageModule = await loadProjectDetailPageModule();

    expect(pageModule.default).toBeDefined();

    const renderPage = pageModule.default;

    if (!renderPage) {
      throw new Error("project detail page module is missing");
    }

    vi.spyOn(ProjectService.prototype, "getProjectBySlug").mockResolvedValue(createProjectFixture());
    vi.spyOn(ProjectService.prototype, "listProjects").mockResolvedValue([
      createProjectFixture({ id: "project-1", slug: "dawn-room", title: "Dawn Room", order: 0 }),
      createProjectFixture(),
      createProjectFixture({
        id: "project-3",
        slug: "sun-archive",
        title: "Sun Archive",
        year: 2024,
        color: "#a46f43",
        order: 2,
      }),
      createProjectFixture({
        id: "project-4",
        slug: "draft-room",
        title: "Draft Room",
        isPublished: false,
        order: 3,
      }),
    ]);
    vi.spyOn(ArtworkService.prototype, "listArtworksByProject").mockResolvedValue([
      createArtworkFixture(),
    ]);

    const markup = renderToStaticMarkup(
      await renderPage({
        params: Promise.resolve({ slug: "blue-room" }),
      }),
    );

    expect(markup).toContain('data-testid="project-nav"');
    expect(markup).toContain('href="/exhibition/dawn-room"');
    expect(markup).toContain('href="/exhibition/sun-archive"');
    expect(markup).not.toContain('href="/exhibition/draft-room"');
  });
});
