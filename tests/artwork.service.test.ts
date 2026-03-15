import { describe, expect, test, vi } from "vitest";

import type { IArtworkRepository } from "@/lib/repositories/interfaces";
import { ArtworkService } from "@/lib/services/ArtworkService";
import type { ArtworkDTO } from "@/types/artwork";

const createArtworkFixture = (overrides: Partial<ArtworkDTO> = {}): ArtworkDTO => ({
  id: "artwork-1",
  projectId: "project-1",
  title: "Autumn Light",
  medium: "Oil on canvas",
  dimensions: "120 x 90 cm",
  year: 2024,
  imageUrl: "/uploads/artworks/blue-room/autumn-light.webp",
  thumbnailUrl: "/uploads/artworks/blue-room/autumn-light-thumb.webp",
  description: "Layered surface study",
  order: 0,
  createdAt: new Date("2026-03-14T00:00:00.000Z"),
  updatedAt: new Date("2026-03-14T00:00:00.000Z"),
  ...overrides,
});

const createRepository = (overrides: Partial<IArtworkRepository> = {}): IArtworkRepository => ({
  findByProjectId: vi.fn().mockResolvedValue([]),
  findById: vi.fn().mockResolvedValue(null),
  create: vi.fn(),
  update: vi.fn(),
  delete: vi.fn(),
  reorder: vi.fn().mockResolvedValue(undefined),
  ...overrides,
});

describe("ArtworkService reorder validation", () => {
  test("reorderArtworks rejects duplicate artwork ids", async () => {
    const repository = createRepository();
    const service = new ArtworkService(repository);

    await expect(service.reorderArtworks(["artwork-1", "artwork-1"])).rejects.toThrow(
      "Invalid artwork order payload",
    );
    expect(repository.findById).not.toHaveBeenCalled();
    expect(repository.reorder).not.toHaveBeenCalled();
  });

  test("reorderArtworks rejects mixed-project artwork ids", async () => {
    const repository = createRepository({
      findById: vi
        .fn()
        .mockResolvedValueOnce(createArtworkFixture())
        .mockResolvedValueOnce(createArtworkFixture({ id: "artwork-2", projectId: "project-2" })),
    });
    const service = new ArtworkService(repository);

    await expect(service.reorderArtworks(["artwork-1", "artwork-2"])).rejects.toThrow(
      "Invalid artwork order payload",
    );
    expect(repository.reorder).not.toHaveBeenCalled();
  });

  test("reorderArtworks rejects incomplete artwork lists for a project", async () => {
    const repository = createRepository({
      findById: vi.fn().mockResolvedValue(createArtworkFixture()),
      findByProjectId: vi.fn().mockResolvedValue([
        createArtworkFixture(),
        createArtworkFixture({ id: "artwork-2", order: 1 }),
      ]),
    });
    const service = new ArtworkService(repository);

    await expect(service.reorderArtworks(["artwork-1"])).rejects.toThrow(
      "Invalid artwork order payload",
    );
    expect(repository.reorder).not.toHaveBeenCalled();
  });

  test("reorderArtworks persists a complete same-project order", async () => {
    const repository = createRepository({
      findById: vi
        .fn()
        .mockResolvedValueOnce(createArtworkFixture({ id: "artwork-2", order: 1 }))
        .mockResolvedValueOnce(createArtworkFixture()),
      findByProjectId: vi.fn().mockResolvedValue([
        createArtworkFixture(),
        createArtworkFixture({ id: "artwork-2", order: 1 }),
      ]),
    });
    const service = new ArtworkService(repository);

    await expect(service.reorderArtworks(["artwork-2", "artwork-1"])).resolves.toBeUndefined();
    expect(repository.reorder).toHaveBeenCalledWith(["artwork-2", "artwork-1"]);
  });
});
