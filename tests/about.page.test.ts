import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, test, vi } from "vitest";

import { ArtistService } from "@/lib/services/ArtistService";
import type { ArtistProfileDTO } from "@/types/artist";

type AboutPageModule = typeof import("../src/app/(public)/about/page");

const loadAboutPageModule = async (): Promise<Partial<AboutPageModule>> => {
  try {
      return await import("../src/app/(public)/about/page");
  } catch {
    return {};
  }
};

const createProfileFixture = (overrides: Partial<ArtistProfileDTO> = {}): ArtistProfileDTO => ({
  id: "artist-1",
  name: "Na Kyung",
  bio: "Na Kyung builds quiet paintings, printed matter, and light studies into a slow editorial archive.",
  education: ["MFA, Seoul National University", "BFA, Hongik University"],
  exhibitions: [
    {
      title: "Blue Room",
      year: 2026,
      venue: "Nakyung Museum, Seoul",
    },
    {
      title: "Sun Archive",
      year: 2024,
      venue: "Project Space Layer, Busan",
    },
  ],
  awards: ["Young Artist Prize, 2025", "Seoul Visual Arts Grant, 2023"],
  profileImageUrl: "https://example.com/profile.webp",
  contacts: {
    email: "studio@nakyung.art",
    instagram: "@nakyungatelier",
    behance: "nakyungstudio",
  },
  ...overrides,
});

describe("about page", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    globalThis.React = React;
  });

  test("renders a full artist profile with editorial sections and clickable contacts", async () => {
    const pageModule = await loadAboutPageModule();

    expect(pageModule.default).toBeDefined();

    const getProfileMock = vi.spyOn(ArtistService.prototype, "getProfile");
    getProfileMock.mockResolvedValue(createProfileFixture());

    const markup = renderToStaticMarkup(await pageModule.default?.());

    expect(getProfileMock).toHaveBeenCalledTimes(1);
    expect(markup).toContain('data-testid="about-hero"');
    expect(markup).toContain('data-testid="about-bio"');
    expect(markup).toContain('data-testid="about-contacts"');
    expect(markup).toContain("Na Kyung");
    expect(markup).toContain("MFA, Seoul National University");
    expect(markup).toContain("Blue Room");
    expect(markup).toContain("Young Artist Prize, 2025");
    expect(markup).toContain('href="mailto:studio@nakyung.art"');
    expect(markup).toContain('href="https://www.instagram.com/nakyungatelier"');
    expect(markup).toContain('href="https://www.behance.net/nakyungstudio"');
  });

  test("keeps the page usable when only name and bio exist", async () => {
    const pageModule = await loadAboutPageModule();

    expect(pageModule.default).toBeDefined();

    const getProfileMock = vi.spyOn(ArtistService.prototype, "getProfile");
    getProfileMock.mockResolvedValue(
      createProfileFixture({
        bio: "A condensed note remains readable even before the full archive is published.",
        education: [],
        exhibitions: [],
        awards: [],
        profileImageUrl: null,
        contacts: {},
      }),
    );

    const markup = renderToStaticMarkup(await pageModule.default?.());

    expect(getProfileMock).toHaveBeenCalledTimes(1);
    expect(markup).toContain('data-testid="about-hero"');
    expect(markup).toContain('data-testid="about-bio"');
    expect(markup).toContain('data-testid="about-contacts"');
    expect(markup).toContain("Na Kyung");
    expect(markup).toContain("A condensed note remains readable even before the full archive is published.");
    expect(markup).toContain("Public contact details have not yet been placed on view.");
    expect(markup).not.toContain("MFA, Seoul National University");
    expect(markup).not.toContain("Blue Room");
    expect(markup).not.toContain("Young Artist Prize, 2025");
    expect(markup).not.toContain("mailto:");
  });
});
