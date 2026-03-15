import { describe, expect, test } from "vitest";

import type { ArtworkDTO } from "@/types/artwork";

type ArtworkUiModule = typeof import("@/components/admin/artworkUi");

const loadArtworkUiModule = async (): Promise<Partial<ArtworkUiModule>> => {
  try {
    return await import("@/components/admin/artworkUi");
  } catch {
    return {};
  }
};

const createArtworkFixture = (overrides: Partial<ArtworkDTO> = {}): ArtworkDTO => ({
  id: "artwork-1",
  projectId: "project-1",
  title: "Moon Jar",
  medium: "Oil on canvas",
  dimensions: "91 x 116 cm",
  year: 2024,
  imageUrl: "https://example.com/artwork.jpg",
  thumbnailUrl: "https://example.com/artwork-thumb.jpg",
  description: "Layered textures and muted tones.",
  order: 0,
  createdAt: new Date("2026-03-14T00:00:00.000Z"),
  updatedAt: new Date("2026-03-14T00:00:00.000Z"),
  ...overrides,
});

describe("artwork admin ui helpers", () => {
  test("createArtworkFormDraft returns empty defaults for create mode", async () => {
    const artworkUiModule = await loadArtworkUiModule();

    expect(artworkUiModule.createArtworkFormDraft).toBeDefined();

    expect(artworkUiModule.createArtworkFormDraft?.()).toEqual({
      title: "",
      medium: "",
      dimensions: "",
      year: "",
      description: "",
    });
  });

  test("createArtworkFormDraft fills values from the existing artwork", async () => {
    const artworkUiModule = await loadArtworkUiModule();

    expect(artworkUiModule.createArtworkFormDraft).toBeDefined();

    expect(artworkUiModule.createArtworkFormDraft?.(createArtworkFixture())).toEqual({
      title: "Moon Jar",
      medium: "Oil on canvas",
      dimensions: "91 x 116 cm",
      year: "2024",
      description: "Layered textures and muted tones.",
    });

    expect(
      artworkUiModule.createArtworkFormDraft?.(
        createArtworkFixture({ year: null, description: null, medium: "", dimensions: "" }),
      ),
    ).toEqual({
      title: "Moon Jar",
      medium: "",
      dimensions: "",
      year: "",
      description: "",
    });
  });

  test("reorderArtworks moves a dragged artwork before the drop target", async () => {
    const artworkUiModule = await loadArtworkUiModule();

    expect(artworkUiModule.reorderArtworks).toBeDefined();

    const reordered = artworkUiModule.reorderArtworks?.(
      [
        createArtworkFixture({ id: "artwork-1", order: 0 }),
        createArtworkFixture({ id: "artwork-2", order: 1, title: "Second" }),
        createArtworkFixture({ id: "artwork-3", order: 2, title: "Third" }),
      ],
      "artwork-3",
      "artwork-1",
    );

    expect(reordered?.map((artwork) => artwork.id)).toEqual([
      "artwork-3",
      "artwork-1",
      "artwork-2",
    ]);
    expect(reordered?.map((artwork) => artwork.order)).toEqual([0, 1, 2]);
  });
});
