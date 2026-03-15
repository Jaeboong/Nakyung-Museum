import { describe, expect, test } from "vitest";

type ArtworkAdminModule = {
  createArtworkSchema?: {
    safeParse: (input: unknown) =>
      | { success: true; data: unknown }
      | { success: false; error: { issues: Array<{ path?: unknown[] }> } };
  };
  updateArtworkSchema?: {
    safeParse: (input: unknown) =>
      | { success: true; data: unknown }
      | { success: false; error: { issues: Array<{ path?: unknown[] }> } };
  };
  reorderArtworksSchema?: {
    safeParse: (input: unknown) =>
      | { success: true; data: unknown }
      | { success: false; error: { issues: Array<{ path?: unknown[] }> } };
  };
};

const loadArtworkAdminModule = async (): Promise<ArtworkAdminModule> => {
  const artworkAdminModulePath = "@/lib/artworks/artworkAdmin";

  try {
    return (await import(artworkAdminModulePath)) as ArtworkAdminModule;
  } catch {
    return {};
  }
};

describe("artwork admin helpers", () => {
  test("createArtworkSchema trims title and requires projectId plus imageUrl", async () => {
    const artworkAdminModule = await loadArtworkAdminModule();

    expect(artworkAdminModule.createArtworkSchema).toBeDefined();

    const validResult = artworkAdminModule.createArtworkSchema?.safeParse({
      projectId: "project-1",
      title: "  Autumn Light  ",
      medium: "  Oil on canvas  ",
      imageUrl: "  /uploads/artworks/autumn-light.webp  ",
    });

    expect(validResult?.success).toBe(true);
    if (!validResult || validResult.success !== true) {
      throw new Error("Expected createArtworkSchema validation to succeed");
    }
    expect(validResult.data).toEqual({
      projectId: "project-1",
      title: "Autumn Light",
      medium: "Oil on canvas",
      imageUrl: "/uploads/artworks/autumn-light.webp",
    });

    const missingProjectIdResult = artworkAdminModule.createArtworkSchema?.safeParse({
      projectId: "   ",
      title: "Autumn Light",
      imageUrl: "/uploads/artworks/autumn-light.webp",
    });

    expect(missingProjectIdResult?.success).toBe(false);
    if (!missingProjectIdResult || missingProjectIdResult.success) {
      throw new Error("Expected createArtworkSchema to reject a blank projectId");
    }
    expect(missingProjectIdResult.error.issues[0]?.path).toEqual(["projectId"]);

    const missingImageUrlResult = artworkAdminModule.createArtworkSchema?.safeParse({
      projectId: "project-1",
      title: "Autumn Light",
      imageUrl: "   ",
    });

    expect(missingImageUrlResult?.success).toBe(false);
    if (!missingImageUrlResult || missingImageUrlResult.success) {
      throw new Error("Expected createArtworkSchema to reject a blank imageUrl");
    }
    expect(missingImageUrlResult.error.issues[0]?.path).toEqual(["imageUrl"]);
  });

  test("updateArtworkSchema keeps all fields optional and trims nullable string fields", async () => {
    const artworkAdminModule = await loadArtworkAdminModule();

    expect(artworkAdminModule.updateArtworkSchema).toBeDefined();

    const emptyResult = artworkAdminModule.updateArtworkSchema?.safeParse({});

    expect(emptyResult?.success).toBe(true);
    if (!emptyResult || emptyResult.success !== true) {
      throw new Error("Expected updateArtworkSchema to allow an empty object");
    }
    expect(emptyResult.data).toEqual({});

    const trimmedResult = artworkAdminModule.updateArtworkSchema?.safeParse({
      title: "  Evening Study  ",
      medium: "  Ink  ",
      dimensions: "  24 x 36 cm  ",
      imageUrl: "  /uploads/artworks/evening-study.webp  ",
      thumbnailUrl: "   ",
      description: "   ",
      year: "2024",
      order: 2,
    });

    expect(trimmedResult?.success).toBe(true);
    if (!trimmedResult || trimmedResult.success !== true) {
      throw new Error("Expected updateArtworkSchema validation to succeed");
    }
    expect(trimmedResult.data).toEqual({
      title: "Evening Study",
      medium: "Ink",
      dimensions: "24 x 36 cm",
      imageUrl: "/uploads/artworks/evening-study.webp",
      thumbnailUrl: null,
      description: null,
      year: 2024,
      order: 2,
    });
  });

  test("reorderArtworksSchema requires at least one artwork id", async () => {
    const artworkAdminModule = await loadArtworkAdminModule();

    expect(artworkAdminModule.reorderArtworksSchema).toBeDefined();

    const invalidResult = artworkAdminModule.reorderArtworksSchema?.safeParse({ ids: [] });

    expect(invalidResult?.success).toBe(false);
    if (!invalidResult || invalidResult.success) {
      throw new Error("Expected reorderArtworksSchema validation to fail");
    }
    expect(invalidResult.error.issues[0]?.path).toEqual(["ids"]);

    const validResult = artworkAdminModule.reorderArtworksSchema?.safeParse({
      ids: ["  artwork-2  ", "artwork-1"],
    });

    expect(validResult?.success).toBe(true);
    if (!validResult || validResult.success !== true) {
      throw new Error("Expected reorderArtworksSchema validation to succeed");
    }
    expect(validResult.data).toEqual({ ids: ["artwork-2", "artwork-1"] });
  });
});
