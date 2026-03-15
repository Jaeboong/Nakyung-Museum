import { describe, expect, test } from "vitest";

type ProfileAdminModule = typeof import("@/lib/profile/profileAdmin");

const loadProfileAdminModule = async (): Promise<Partial<ProfileAdminModule>> => {
  try {
    return await import("@/lib/profile/profileAdmin");
  } catch {
    return {};
  }
};

describe("profile admin helpers", () => {
  test("updateProfileSchema trims the artist name", async () => {
    const profileAdminModule = await loadProfileAdminModule();

    expect(profileAdminModule.updateProfileSchema).toBeDefined();

    const result = profileAdminModule.updateProfileSchema?.safeParse({
      name: "  Nakyung  ",
    });

    expect(result?.success).toBe(true);
    expect(result?.data).toMatchObject({
      name: "Nakyung",
    });
  });

  test("updateProfileSchema validates exhibition entries", async () => {
    const profileAdminModule = await loadProfileAdminModule();

    expect(profileAdminModule.updateProfileSchema).toBeDefined();

    const result = profileAdminModule.updateProfileSchema?.safeParse({
      name: "Nakyung",
      exhibitions: [{ title: "Solo Show", year: 2024 }],
    });

    expect(result?.success).toBe(false);
    if (!result || result.success) {
      throw new Error("Expected updateProfileSchema validation to fail");
    }
    expect(result.error.issues[0]?.path).toEqual(["exhibitions", 0, "venue"]);
  });

  test("updateProfileSchema converts a blank profile image URL to null", async () => {
    const profileAdminModule = await loadProfileAdminModule();

    expect(profileAdminModule.updateProfileSchema).toBeDefined();

    const result = profileAdminModule.updateProfileSchema?.safeParse({
      name: "Nakyung",
      profileImageUrl: "",
    });

    expect(result?.success).toBe(true);
    expect(result?.data).toMatchObject({
      profileImageUrl: null,
    });
  });
});
