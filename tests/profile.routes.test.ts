import { beforeEach, describe, expect, test, vi } from "vitest";

import { ArtistService } from "@/lib/services/ArtistService";
import type { ArtistProfileDTO } from "@/types/artist";

const authMock = vi.fn();

vi.mock("@/lib/auth/config", () => ({
  auth: authMock,
}));

const createProfileFixture = (overrides: Partial<ArtistProfileDTO> = {}): ArtistProfileDTO => ({
  id: "artist-1",
  name: "나경",
  bio: "회화 작업을 중심으로 활동합니다.",
  education: ["서울예술대학교 회화과"],
  exhibitions: [{ title: "빛의 결", year: 2024, venue: "Nakyung Museum" }],
  awards: ["신진작가상"],
  profileImageUrl: "/uploads/profile/nakyung.webp",
  contacts: {
    email: "artist@example.com",
    instagram: "nakyung.artist",
    behance: "nakyung",
  },
  ...overrides,
});

const loadRouteModule = async <T extends object>(modulePath: string): Promise<Partial<T>> => {
  try {
    return (await import(modulePath)) as T;
  } catch {
    return {};
  }
};

describe("profile api route", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    authMock.mockReset();
    authMock.mockResolvedValue({ user: { email: "admin@example.com" } });
  });

  test("GET /api/profile returns 401 when unauthenticated", async () => {
    authMock.mockResolvedValue(null);

    const route = await loadRouteModule<{
      GET: (request: Request) => Promise<Response>;
    }>("@/app/api/profile/route");

    expect(typeof route.GET).toBe("function");

    const response = await route.GET?.(new Request("http://localhost/api/profile"));
    const body = await response?.json();

    expect(response?.status).toBe(401);
    expect(body).toEqual({ error: "Unauthorized" });
  });

  test("GET /api/profile returns the artist profile for an authenticated admin", async () => {
    const profile = createProfileFixture();
    const getProfileMock = vi.spyOn(ArtistService.prototype, "getProfile");
    getProfileMock.mockResolvedValue(profile);

    const route = await loadRouteModule<{
      GET: (request: Request) => Promise<Response>;
    }>("@/app/api/profile/route");

    expect(typeof route.GET).toBe("function");

    const response = await route.GET?.(new Request("http://localhost/api/profile"));
    const body = await response?.json();

    expect(getProfileMock).toHaveBeenCalledWith();
    expect(response?.status).toBe(200);
    expect(body).toMatchObject({
      id: profile.id,
      name: profile.name,
      profileImageUrl: profile.profileImageUrl,
    });
  });

  test("PATCH /api/profile requires auth", async () => {
    authMock.mockResolvedValue(null);

    const route = await loadRouteModule<{
      PATCH: (request: Request) => Promise<Response>;
    }>("@/app/api/profile/route");

    expect(typeof route.PATCH).toBe("function");

    const response = await route.PATCH?.(
      new Request("http://localhost/api/profile", {
        method: "PATCH",
        body: JSON.stringify({ name: "나경" }),
      }),
    );
    const body = await response?.json();

    expect(response?.status).toBe(401);
    expect(body).toEqual({ error: "Unauthorized" });
  });

  test("PATCH /api/profile validates input and upserts the artist profile", async () => {
    const upsertedProfile = createProfileFixture({
      name: "Nakyung",
      profileImageUrl: null,
      education: ["홍익대학교 회화과"],
      awards: ["올해의 작가상"],
    });
    const upsertProfileMock = vi.spyOn(ArtistService.prototype, "upsertProfile");
    upsertProfileMock.mockResolvedValue(upsertedProfile);

    const route = await loadRouteModule<{
      PATCH: (request: Request) => Promise<Response>;
    }>("@/app/api/profile/route");

    expect(typeof route.PATCH).toBe("function");

    const invalidResponse = await route.PATCH?.(
      new Request("http://localhost/api/profile", {
        method: "PATCH",
        body: JSON.stringify({ name: "   " }),
      }),
    );
    const invalidBody = await invalidResponse?.json();

    expect(invalidResponse?.status).toBe(400);
    expect(invalidBody).toEqual({ error: "Invalid profile payload" });

    const validResponse = await route.PATCH?.(
      new Request("http://localhost/api/profile", {
        method: "PATCH",
        body: JSON.stringify({
          name: "  Nakyung  ",
          bio: "  회화 작업을 중심으로 활동합니다.  ",
          education: ["  홍익대학교 회화과  "],
          exhibitions: [{ title: "  결의 풍경  ", year: "2025", venue: "  서울시립미술관  " }],
          awards: ["  올해의 작가상  "],
          profileImageUrl: "",
          contacts: {
            email: "artist@example.com",
            instagram: "nakyung.artist",
          },
        }),
      }),
    );
    const validBody = await validResponse?.json();

    expect(upsertProfileMock).toHaveBeenCalledWith({
      name: "Nakyung",
      bio: "회화 작업을 중심으로 활동합니다.",
      education: ["홍익대학교 회화과"],
      exhibitions: [{ title: "결의 풍경", year: 2025, venue: "서울시립미술관" }],
      awards: ["올해의 작가상"],
      profileImageUrl: null,
      contacts: {
        email: "artist@example.com",
        instagram: "nakyung.artist",
      },
    });
    expect(validResponse?.status).toBe(200);
    expect(validBody).toMatchObject({
      id: upsertedProfile.id,
      name: upsertedProfile.name,
      profileImageUrl: upsertedProfile.profileImageUrl,
    });
  });
});
