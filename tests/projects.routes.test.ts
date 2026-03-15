import { beforeEach, describe, expect, test, vi } from "vitest";

import { ProjectService } from "@/lib/services/ProjectService";
import type { ProjectDTO } from "@/types/project";

const authMock = vi.fn();

vi.mock("@/lib/auth/config", () => ({
  auth: authMock,
}));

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

const loadRouteModule = async <T extends object>(modulePath: string): Promise<Partial<T>> => {
  try {
    return (await import(modulePath)) as T;
  } catch {
    return {};
  }
};

describe("projects api routes", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    authMock.mockReset();
    authMock.mockResolvedValue({ user: { email: "admin@example.com" } });
  });

  test("GET /api/projects returns 401 when unauthenticated", async () => {
    authMock.mockResolvedValue(null);

    const route = await loadRouteModule<{
      GET: (request: Request) => Promise<Response>;
    }>("@/app/api/projects/route");

    expect(typeof route.GET).toBe("function");

    const response = await route.GET?.(new Request("http://localhost/api/projects"));
    const body = await response?.json();

    expect(response?.status).toBe(401);
    expect(body).toEqual({ error: "Unauthorized" });
  });

  test("GET /api/projects returns all projects for an authenticated admin", async () => {
    const project = createProjectFixture();
    const listProjectsMock = vi.spyOn(ProjectService.prototype, "listProjects");
    listProjectsMock.mockResolvedValue([project]);

    const route = await loadRouteModule<{
      GET: (request: Request) => Promise<Response>;
    }>("@/app/api/projects/route");

    expect(typeof route.GET).toBe("function");

    const response = await route.GET?.(new Request("http://localhost/api/projects"));
    const body = await response?.json();

    expect(listProjectsMock).toHaveBeenCalledWith(false);
    expect(response?.status).toBe(200);
    expect(body).toHaveLength(1);
    expect(body[0]).toMatchObject({ id: project.id, slug: project.slug, title: project.title });
  });

  test("POST /api/projects validates input and generates a slug before creating", async () => {
    const createdProject = createProjectFixture();
    const createProjectMock = vi.spyOn(ProjectService.prototype, "createProject");
    createProjectMock.mockResolvedValue(createdProject);

    const route = await loadRouteModule<{
      POST: (request: Request) => Promise<Response>;
    }>("@/app/api/projects/route");

    expect(typeof route.POST).toBe("function");

    const response = await route.POST?.(
      new Request("http://localhost/api/projects", {
        method: "POST",
        body: JSON.stringify({
          title: "  Blue Room  ",
          slug: "",
          description: "  Layered installation  ",
          year: 2026,
          color: "#12ABef",
        }),
      }),
    );
    const body = await response?.json();

    expect(createProjectMock).toHaveBeenCalledWith({
      title: "Blue Room",
      slug: "blue-room",
      description: "Layered installation",
      year: 2026,
      color: "#12ABef",
    });
    expect(response?.status).toBe(201);
    expect(body).toMatchObject({ id: createdProject.id, slug: createdProject.slug });
  });

  test("GET /api/projects/[id] returns 404 when the project does not exist", async () => {
    const getProjectByIdMock = vi.spyOn(ProjectService.prototype, "getProjectById");
    getProjectByIdMock.mockResolvedValue(null);

    const route = await loadRouteModule<{
      GET: (request: Request, context: { params: Promise<{ id: string }> }) => Promise<Response>;
    }>("@/app/api/projects/[id]/route");

    expect(typeof route.GET).toBe("function");

    const response = await route.GET?.(new Request("http://localhost/api/projects/project-1"), {
      params: Promise.resolve({ id: "project-1" }),
    });
    const body = await response?.json();

    expect(getProjectByIdMock).toHaveBeenCalledWith("project-1");
    expect(response?.status).toBe(404);
    expect(body).toEqual({ error: "Project not found" });
  });

  test("PATCH /api/projects/[id] requires auth and normalizes update input", async () => {
    authMock.mockResolvedValue(null);

    const route = await loadRouteModule<{
      PATCH: (request: Request, context: { params: Promise<{ id: string }> }) => Promise<Response>;
    }>("@/app/api/projects/[id]/route");

    expect(typeof route.PATCH).toBe("function");

    const response = await route.PATCH?.(
      new Request("http://localhost/api/projects/project-1", {
        method: "PATCH",
        body: JSON.stringify({ title: "Updated" }),
      }),
      { params: Promise.resolve({ id: "project-1" }) },
    );
    const body = await response?.json();

    expect(response?.status).toBe(401);
    expect(body).toEqual({ error: "Unauthorized" });
  });

  test("PATCH /api/projects/[id] updates the project with normalized fields", async () => {
    const updatedProject = createProjectFixture({
      title: "Archive Room",
      slug: "archive-room",
      isPublished: true,
    });
    const updateProjectMock = vi.spyOn(ProjectService.prototype, "updateProject");
    updateProjectMock.mockResolvedValue(updatedProject);

    const route = await loadRouteModule<{
      PATCH: (request: Request, context: { params: Promise<{ id: string }> }) => Promise<Response>;
    }>("@/app/api/projects/[id]/route");

    expect(typeof route.PATCH).toBe("function");

    const response = await route.PATCH?.(
      new Request("http://localhost/api/projects/project-1", {
        method: "PATCH",
        body: JSON.stringify({
          title: "  Archive Room  ",
          slug: "",
          description: "  Updated copy  ",
          isPublished: true,
        }),
      }),
      { params: Promise.resolve({ id: "project-1" }) },
    );
    const body = await response?.json();

    expect(updateProjectMock).toHaveBeenCalledWith("project-1", {
      title: "Archive Room",
      slug: "archive-room",
      description: "Updated copy",
      isPublished: true,
    });
    expect(response?.status).toBe(200);
    expect(body).toMatchObject({ id: updatedProject.id, slug: updatedProject.slug });
  });

  test("DELETE /api/projects/[id] deletes the project", async () => {
    const deleteProjectMock = vi.spyOn(ProjectService.prototype, "deleteProject");
    deleteProjectMock.mockResolvedValue(undefined);

    const route = await loadRouteModule<{
      DELETE: (request: Request, context: { params: Promise<{ id: string }> }) => Promise<Response>;
    }>("@/app/api/projects/[id]/route");

    expect(typeof route.DELETE).toBe("function");

    const response = await route.DELETE?.(new Request("http://localhost/api/projects/project-1"), {
      params: Promise.resolve({ id: "project-1" }),
    });

    expect(deleteProjectMock).toHaveBeenCalledWith("project-1");
    expect(response?.status).toBe(204);
  });

  test("POST /api/projects/reorder requires auth", async () => {
    authMock.mockResolvedValue(null);

    const route = await loadRouteModule<{
      POST: (request: Request) => Promise<Response>;
    }>("@/app/api/projects/reorder/route");

    expect(typeof route.POST).toBe("function");

    const response = await route.POST?.(
      new Request("http://localhost/api/projects/reorder", {
        method: "POST",
        body: JSON.stringify({ ids: ["project-2", "project-1"] }),
      }),
    );
    const body = await response?.json();

    expect(response?.status).toBe(401);
    expect(body).toEqual({ error: "Unauthorized" });
  });

  test("POST /api/projects/reorder validates ids and reorders projects", async () => {
    const reorderProjectsMock = vi.spyOn(ProjectService.prototype, "reorderProjects");
    reorderProjectsMock.mockResolvedValue(undefined);

    const route = await loadRouteModule<{
      POST: (request: Request) => Promise<Response>;
    }>("@/app/api/projects/reorder/route");

    expect(typeof route.POST).toBe("function");

    const invalidResponse = await route.POST?.(
      new Request("http://localhost/api/projects/reorder", {
        method: "POST",
        body: JSON.stringify({ ids: [] }),
      }),
    );
    const invalidBody = await invalidResponse?.json();

    expect(invalidResponse?.status).toBe(400);
    expect(invalidBody).toEqual({ error: "Invalid project order payload" });

    const validResponse = await route.POST?.(
      new Request("http://localhost/api/projects/reorder", {
        method: "POST",
        body: JSON.stringify({ ids: ["project-2", "project-1"] }),
      }),
    );
    const validBody = await validResponse?.json();

    expect(reorderProjectsMock).toHaveBeenCalledWith(["project-2", "project-1"]);
    expect(validResponse?.status).toBe(200);
    expect(validBody).toEqual({ success: true });
  });

  test("POST /api/projects/reorder returns 400 when the service rejects an incomplete order", async () => {
    const reorderProjectsMock = vi.spyOn(ProjectService.prototype, "reorderProjects");
    reorderProjectsMock.mockRejectedValue(new Error("Invalid project order payload"));

    const route = await loadRouteModule<{
      POST: (request: Request) => Promise<Response>;
    }>("@/app/api/projects/reorder/route");

    expect(typeof route.POST).toBe("function");

    const response = await route.POST?.(
      new Request("http://localhost/api/projects/reorder", {
        method: "POST",
        body: JSON.stringify({ ids: ["project-1"] }),
      }),
    );
    const body = await response?.json();

    expect(response?.status).toBe(400);
    expect(body).toEqual({ error: "Invalid project order payload" });
  });
});
