import { describe, expect, test } from "vitest";

type ProjectAdminModule = typeof import("@/lib/projects/projectAdmin");

const loadProjectAdminModule = async (): Promise<Partial<ProjectAdminModule>> => {
  try {
    return await import("@/lib/projects/projectAdmin");
  } catch {
    return {};
  }
};

describe("project admin helpers", () => {
  test("generateProjectSlug normalizes a title into a kebab-case slug", async () => {
    const projectAdminModule = await loadProjectAdminModule();

    expect(typeof projectAdminModule.generateProjectSlug).toBe("function");
    expect(projectAdminModule.generateProjectSlug?.("  Blue Room: Study #1  ")).toBe(
      "blue-room-study-1",
    );
  });

  test("createProjectSchema trims fields and generates a slug from the title when blank", async () => {
    const projectAdminModule = await loadProjectAdminModule();

    expect(projectAdminModule.createProjectSchema).toBeDefined();

    const result = projectAdminModule.createProjectSchema?.safeParse({
      title: "  Blue Room  ",
      slug: "",
      description: "  Layered installation  ",
      year: 2026,
      color: "#12ABef",
    });

    expect(result?.success).toBe(true);
    expect(result?.data).toEqual({
      title: "Blue Room",
      slug: "blue-room",
      description: "Layered installation",
      year: 2026,
      color: "#12ABef",
    });
  });

  test("updateProjectSchema rejects invalid colors", async () => {
    const projectAdminModule = await loadProjectAdminModule();

    expect(projectAdminModule.updateProjectSchema).toBeDefined();

    const result = projectAdminModule.updateProjectSchema?.safeParse({
      title: "Archive",
      color: "blue",
    });

    expect(result?.success).toBe(false);
    if (!result || result.success) {
      throw new Error("Expected updateProjectSchema validation to fail");
    }
    expect(result.error.issues[0]?.path).toEqual(["color"]);
  });

  test("reorderProjectsSchema requires at least one project id", async () => {
    const projectAdminModule = await loadProjectAdminModule();

    expect(projectAdminModule.reorderProjectsSchema).toBeDefined();

    const result = projectAdminModule.reorderProjectsSchema?.safeParse({ ids: [] });

    expect(result?.success).toBe(false);
    if (!result || result.success) {
      throw new Error("Expected reorderProjectsSchema validation to fail");
    }
    expect(result.error.issues[0]?.path).toEqual(["ids"]);
  });
});
