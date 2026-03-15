import { beforeEach, describe, expect, test, vi } from "vitest";

import { ArtworkService } from "@/lib/services/ArtworkService";
import { ImageService } from "@/lib/services/ImageService";
import type { ArtworkDTO } from "@/types/artwork";

const authMock = vi.fn();

vi.mock("@/lib/auth/config", () => ({
  auth: authMock,
}));

const createArtworkFixture = (overrides: Partial<ArtworkDTO> = {}): ArtworkDTO => ({
  id: "artwork-1",
  projectId: "project-1",
  title: "Autumn Light",
  medium: "Oil on canvas",
  dimensions: "120 x 90 cm",
  year: 2024,
  imageUrl: "/uploads/artworks/autumn-light.webp",
  thumbnailUrl: "/uploads/artworks/autumn-light-thumb.webp",
  description: "Layered surface study",
  order: 0,
  createdAt: new Date("2026-03-14T00:00:00.000Z"),
  updatedAt: new Date("2026-03-14T00:00:00.000Z"),
  ...overrides,
});

const loadRouteModule = async <T extends object>(modulePath: string): Promise<Partial<T>> => {
  try {
    return (await import(modulePath)) as T;
  } catch {
    return {};
  }
};

describe("artworks api routes", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    authMock.mockReset();
    authMock.mockResolvedValue({ user: { email: "admin@example.com" } });
    delete process.env.MAX_FILE_SIZE;
  });

  test("GET /api/artworks returns 401 when unauthenticated", async () => {
    authMock.mockResolvedValue(null);

    const route = await loadRouteModule<{
      GET: (request: Request) => Promise<Response>;
    }>("@/app/api/artworks/route");

    expect(typeof route.GET).toBe("function");

    const response = await route.GET?.(new Request("http://localhost/api/artworks?projectId=project-1"));
    const body = await response?.json();

    expect(response?.status).toBe(401);
    expect(body).toEqual({ error: "Unauthorized" });
  });

  test("GET /api/artworks returns 400 when projectId is missing", async () => {
    const listArtworksByProjectMock = vi.spyOn(ArtworkService.prototype, "listArtworksByProject");

    const route = await loadRouteModule<{
      GET: (request: Request) => Promise<Response>;
    }>("@/app/api/artworks/route");

    expect(typeof route.GET).toBe("function");

    const response = await route.GET?.(new Request("http://localhost/api/artworks"));
    const body = await response?.json();

    expect(listArtworksByProjectMock).not.toHaveBeenCalled();
    expect(response?.status).toBe(400);
    expect(body).toEqual({ error: "Project id is required" });
  });

  test("GET /api/artworks returns artworks for the requested project", async () => {
    const artworks = [createArtworkFixture(), createArtworkFixture({ id: "artwork-2", order: 1 })];
    const listArtworksByProjectMock = vi.spyOn(ArtworkService.prototype, "listArtworksByProject");
    listArtworksByProjectMock.mockResolvedValue(artworks);

    const route = await loadRouteModule<{
      GET: (request: Request) => Promise<Response>;
    }>("@/app/api/artworks/route");

    expect(typeof route.GET).toBe("function");

    const response = await route.GET?.(
      new Request("http://localhost/api/artworks?projectId=project-1"),
    );
    const body = await response?.json();

    expect(listArtworksByProjectMock).toHaveBeenCalledWith("project-1");
    expect(response?.status).toBe(200);
    expect(body).toHaveLength(2);
    expect(body[0]).toMatchObject({ id: artworks[0].id, title: artworks[0].title });
  });

  test("POST /api/artworks validates and creates an artwork", async () => {
    const createdArtwork = createArtworkFixture();
    const createArtworkMock = vi.spyOn(ArtworkService.prototype, "createArtwork");
    createArtworkMock.mockResolvedValue(createdArtwork);

    const route = await loadRouteModule<{
      POST: (request: Request) => Promise<Response>;
    }>("@/app/api/artworks/route");

    expect(typeof route.POST).toBe("function");

    const response = await route.POST?.(
      new Request("http://localhost/api/artworks", {
        method: "POST",
        body: JSON.stringify({
          projectId: "project-1",
          title: "  Autumn Light  ",
          medium: "  Oil on canvas  ",
          dimensions: "  120 x 90 cm  ",
          year: "2024",
          imageUrl: "  /uploads/artworks/autumn-light.webp  ",
          thumbnailUrl: "  /uploads/artworks/autumn-light-thumb.webp  ",
          description: "  Layered surface study  ",
        }),
      }),
    );
    const body = await response?.json();

    expect(createArtworkMock).toHaveBeenCalledWith({
      projectId: "project-1",
      title: "Autumn Light",
      medium: "Oil on canvas",
      dimensions: "120 x 90 cm",
      year: 2024,
      imageUrl: "/uploads/artworks/autumn-light.webp",
      thumbnailUrl: "/uploads/artworks/autumn-light-thumb.webp",
      description: "Layered surface study",
    });
    expect(response?.status).toBe(201);
    expect(body).toMatchObject({ id: createdArtwork.id, title: createdArtwork.title });
  });

  test("GET /api/artworks/[id] returns 404 when the artwork does not exist", async () => {
    const getArtworkByIdMock = vi.spyOn(ArtworkService.prototype, "getArtworkById");
    getArtworkByIdMock.mockResolvedValue(null);

    const route = await loadRouteModule<{
      GET: (request: Request, context: { params: Promise<{ id: string }> }) => Promise<Response>;
    }>("@/app/api/artworks/[id]/route");

    expect(typeof route.GET).toBe("function");

    const response = await route.GET?.(new Request("http://localhost/api/artworks/artwork-1"), {
      params: Promise.resolve({ id: "artwork-1" }),
    });
    const body = await response?.json();

    expect(getArtworkByIdMock).toHaveBeenCalledWith("artwork-1");
    expect(response?.status).toBe(404);
    expect(body).toEqual({ error: "Artwork not found" });
  });

  test("PATCH /api/artworks/[id] requires auth", async () => {
    authMock.mockResolvedValue(null);

    const route = await loadRouteModule<{
      PATCH: (request: Request, context: { params: Promise<{ id: string }> }) => Promise<Response>;
    }>("@/app/api/artworks/[id]/route");

    expect(typeof route.PATCH).toBe("function");

    const response = await route.PATCH?.(
      new Request("http://localhost/api/artworks/artwork-1", {
        method: "PATCH",
        body: JSON.stringify({ title: "Updated" }),
      }),
      { params: Promise.resolve({ id: "artwork-1" }) },
    );
    const body = await response?.json();

    expect(response?.status).toBe(401);
    expect(body).toEqual({ error: "Unauthorized" });
  });

  test("PATCH /api/artworks/[id] normalizes update input", async () => {
    const updatedArtwork = createArtworkFixture({
      title: "Evening Study",
      medium: "Ink",
      dimensions: "24 x 36 cm",
      thumbnailUrl: null,
      description: null,
      order: 2,
    });
    const updateArtworkMock = vi.spyOn(ArtworkService.prototype, "updateArtwork");
    updateArtworkMock.mockResolvedValue(updatedArtwork);

    const route = await loadRouteModule<{
      PATCH: (request: Request, context: { params: Promise<{ id: string }> }) => Promise<Response>;
    }>("@/app/api/artworks/[id]/route");

    expect(typeof route.PATCH).toBe("function");

    const response = await route.PATCH?.(
      new Request("http://localhost/api/artworks/artwork-1", {
        method: "PATCH",
        body: JSON.stringify({
          title: "  Evening Study  ",
          medium: "  Ink  ",
          dimensions: "  24 x 36 cm  ",
          imageUrl: "  /uploads/artworks/evening-study.webp  ",
          thumbnailUrl: "   ",
          description: "   ",
          year: "2024",
          order: 2,
        }),
      }),
      { params: Promise.resolve({ id: "artwork-1" }) },
    );
    const body = await response?.json();

    expect(updateArtworkMock).toHaveBeenCalledWith("artwork-1", {
      title: "Evening Study",
      medium: "Ink",
      dimensions: "24 x 36 cm",
      imageUrl: "/uploads/artworks/evening-study.webp",
      thumbnailUrl: null,
      description: null,
      year: 2024,
      order: 2,
    });
    expect(response?.status).toBe(200);
    expect(body).toMatchObject({ id: updatedArtwork.id, title: updatedArtwork.title });
  });

  test("PATCH /api/artworks/[id] returns 404 when the artwork does not exist", async () => {
    const updateArtworkMock = vi.spyOn(ArtworkService.prototype, "updateArtwork");
    updateArtworkMock.mockRejectedValue(new Error("Artwork not found: artwork-1"));

    const route = await loadRouteModule<{
      PATCH: (request: Request, context: { params: Promise<{ id: string }> }) => Promise<Response>;
    }>("@/app/api/artworks/[id]/route");

    expect(typeof route.PATCH).toBe("function");

    const response = await route.PATCH?.(
      new Request("http://localhost/api/artworks/artwork-1", {
        method: "PATCH",
        body: JSON.stringify({ title: "Missing" }),
      }),
      { params: Promise.resolve({ id: "artwork-1" }) },
    );
    const body = await response?.json();

    expect(response?.status).toBe(404);
    expect(body).toEqual({ error: "Artwork not found" });
  });

  test("DELETE /api/artworks/[id] deletes the artwork", async () => {
    const deleteArtworkMock = vi.spyOn(ArtworkService.prototype, "deleteArtwork");
    deleteArtworkMock.mockResolvedValue(undefined);

    const route = await loadRouteModule<{
      DELETE: (request: Request, context: { params: Promise<{ id: string }> }) => Promise<Response>;
    }>("@/app/api/artworks/[id]/route");

    expect(typeof route.DELETE).toBe("function");

    const response = await route.DELETE?.(new Request("http://localhost/api/artworks/artwork-1"), {
      params: Promise.resolve({ id: "artwork-1" }),
    });

    expect(deleteArtworkMock).toHaveBeenCalledWith("artwork-1");
    expect(response?.status).toBe(204);
  });

  test("POST /api/artworks/reorder requires auth", async () => {
    authMock.mockResolvedValue(null);

    const route = await loadRouteModule<{
      POST: (request: Request) => Promise<Response>;
    }>("@/app/api/artworks/reorder/route");

    expect(typeof route.POST).toBe("function");

    const response = await route.POST?.(
      new Request("http://localhost/api/artworks/reorder", {
        method: "POST",
        body: JSON.stringify({ ids: ["artwork-2", "artwork-1"] }),
      }),
    );
    const body = await response?.json();

    expect(response?.status).toBe(401);
    expect(body).toEqual({ error: "Unauthorized" });
  });

  test("POST /api/artworks/reorder validates ids and reorders artworks", async () => {
    const reorderArtworksMock = vi.spyOn(ArtworkService.prototype, "reorderArtworks");
    reorderArtworksMock.mockResolvedValue(undefined);

    const route = await loadRouteModule<{
      POST: (request: Request) => Promise<Response>;
    }>("@/app/api/artworks/reorder/route");

    expect(typeof route.POST).toBe("function");

    const invalidResponse = await route.POST?.(
      new Request("http://localhost/api/artworks/reorder", {
        method: "POST",
        body: JSON.stringify({ ids: [] }),
      }),
    );
    const invalidBody = await invalidResponse?.json();

    expect(invalidResponse?.status).toBe(400);
    expect(invalidBody).toEqual({ error: "Invalid artwork order payload" });

    const validResponse = await route.POST?.(
      new Request("http://localhost/api/artworks/reorder", {
        method: "POST",
        body: JSON.stringify({ ids: ["  artwork-2  ", "artwork-1"] }),
      }),
    );
    const validBody = await validResponse?.json();

    expect(reorderArtworksMock).toHaveBeenCalledWith(["artwork-2", "artwork-1"]);
    expect(validResponse?.status).toBe(200);
    expect(validBody).toEqual({ success: true });
  });

  test("POST /api/artworks/reorder returns 400 when the service rejects an incomplete order", async () => {
    const reorderArtworksMock = vi.spyOn(ArtworkService.prototype, "reorderArtworks");
    reorderArtworksMock.mockRejectedValue(new Error("Invalid artwork order payload"));

    const route = await loadRouteModule<{
      POST: (request: Request) => Promise<Response>;
    }>("@/app/api/artworks/reorder/route");

    expect(typeof route.POST).toBe("function");

    const response = await route.POST?.(
      new Request("http://localhost/api/artworks/reorder", {
        method: "POST",
        body: JSON.stringify({ ids: ["artwork-1"] }),
      }),
    );
    const body = await response?.json();

    expect(response?.status).toBe(400);
    expect(body).toEqual({ error: "Invalid artwork order payload" });
  });

  test("POST /api/upload requires auth", async () => {
    authMock.mockResolvedValue(null);

    const route = await loadRouteModule<{
      POST: (request: Request) => Promise<Response>;
    }>("@/app/api/upload/route");

    expect(typeof route.POST).toBe("function");

    const formData = new FormData();
    formData.set("projectSlug", "blue-room");
    formData.set("file", new File(["image"], "artwork.jpg", { type: "image/jpeg" }));

    const response = await route.POST?.(
      new Request("http://localhost/api/upload", {
        method: "POST",
        body: formData,
      }),
    );
    const body = await response?.json();

    expect(response?.status).toBe(401);
    expect(body).toEqual({ error: "Unauthorized" });
  });

  test("POST /api/upload validates multipart data and uploads an image", async () => {
    const processUploadMock = vi.spyOn(ImageService.prototype, "processUpload");
    processUploadMock.mockResolvedValue({
      imageUrl: "/uploads/artworks/blue-room/autumn-light.webp",
      thumbnailUrl: "/uploads/artworks/blue-room/autumn-light-thumb.webp",
    });

    const route = await loadRouteModule<{
      POST: (request: Request) => Promise<Response>;
    }>("@/app/api/upload/route");

    expect(typeof route.POST).toBe("function");

    const formData = new FormData();
    formData.set("projectSlug", "  blue-room  ");
    formData.set("file", new File(["image"], "autumn-light.jpg", { type: "image/jpeg" }));

    const response = await route.POST?.(
      new Request("http://localhost/api/upload", {
        method: "POST",
        body: formData,
      }),
    );
    const body = await response?.json();

    const [buffer, filename, projectSlug] = processUploadMock.mock.calls[0] ?? [];

    expect(Buffer.isBuffer(buffer)).toBe(true);
    expect(filename).toBe("autumn-light.jpg");
    expect(projectSlug).toBe("blue-room");
    expect(response?.status).toBe(201);
    expect(body).toEqual({
      imageUrl: "/uploads/artworks/blue-room/autumn-light.webp",
      thumbnailUrl: "/uploads/artworks/blue-room/autumn-light-thumb.webp",
    });
  });

  test("POST /api/upload returns 400 for invalid multipart payloads and service errors", async () => {
    const route = await loadRouteModule<{
      POST: (request: Request) => Promise<Response>;
    }>("@/app/api/upload/route");

    expect(typeof route.POST).toBe("function");

    const missingFileFormData = new FormData();
    missingFileFormData.set("projectSlug", "blue-room");

    const missingFileResponse = await route.POST?.(
      new Request("http://localhost/api/upload", {
        method: "POST",
        body: missingFileFormData,
      }),
    );
    const missingFileBody = await missingFileResponse?.json();

    expect(missingFileResponse?.status).toBe(400);
    expect(missingFileBody).toEqual({ error: "File is required" });

    process.env.MAX_FILE_SIZE = "3";

    const oversizedFormData = new FormData();
    oversizedFormData.set("projectSlug", "blue-room");
    oversizedFormData.set("file", new File(["abcd"], "oversized.jpg", { type: "image/jpeg" }));

    const oversizedResponse = await route.POST?.(
      new Request("http://localhost/api/upload", {
        method: "POST",
        body: oversizedFormData,
      }),
    );
    const oversizedBody = await oversizedResponse?.json();

    expect(oversizedResponse?.status).toBe(400);
    expect(oversizedBody).toEqual({ error: "File size exceeds the maximum allowed size" });

    process.env.MAX_FILE_SIZE = "10485760";
    const processUploadMock = vi.spyOn(ImageService.prototype, "processUpload");
    processUploadMock.mockRejectedValue(new Error("Upload failed"));

    const failingFormData = new FormData();
    failingFormData.set("projectSlug", "blue-room");
    failingFormData.set("file", new File(["ok"], "failing.jpg", { type: "image/jpeg" }));

    const failingResponse = await route.POST?.(
      new Request("http://localhost/api/upload", {
        method: "POST",
        body: failingFormData,
      }),
    );
    const failingBody = await failingResponse?.json();

    expect(failingResponse?.status).toBe(400);
    expect(failingBody).toEqual({ error: "Upload failed" });
  });

  test("POST /api/upload rejects unsafe project slugs before calling the image service", async () => {
    const processUploadMock = vi.spyOn(ImageService.prototype, "processUpload");
    processUploadMock.mockResolvedValue({
      imageUrl: "/uploads/artworks/blue-room/autumn-light.webp",
      thumbnailUrl: "/uploads/artworks/blue-room/autumn-light-thumb.webp",
    });

    const route = await loadRouteModule<{
      POST: (request: Request) => Promise<Response>;
    }>("@/app/api/upload/route");

    expect(typeof route.POST).toBe("function");

    const formData = new FormData();
    formData.set("projectSlug", "../blue-room");
    formData.set("file", new File(["image"], "autumn-light.jpg", { type: "image/jpeg" }));

    const response = await route.POST?.(
      new Request("http://localhost/api/upload", {
        method: "POST",
        body: formData,
      }),
    );
    const body = await response?.json();

    expect(processUploadMock).not.toHaveBeenCalled();
    expect(response?.status).toBe(400);
    expect(body).toEqual({ error: "Invalid project slug" });
  });
});
