import { beforeEach, describe, expect, test, vi } from "vitest";

const mkdirMock = vi.fn();
const unlinkMock = vi.fn();
const sharpMock = vi.fn();

vi.mock("node:fs/promises", () => ({
  default: {
    mkdir: mkdirMock,
    unlink: unlinkMock,
  },
}));

vi.mock("sharp", () => ({
  default: sharpMock,
}));

describe("ImageService", () => {
  beforeEach(() => {
    mkdirMock.mockReset();
    unlinkMock.mockReset();
    sharpMock.mockReset();
  });

  test("processUpload rejects unsafe project slugs before writing files", async () => {
    const { ImageService } = await import("@/lib/services/ImageService");
    const service = new ImageService();

    await expect(
      service.processUpload(Buffer.from("image"), "autumn-light.jpg", "../outside"),
    ).rejects.toThrow("Invalid project slug");

    expect(mkdirMock).not.toHaveBeenCalled();
    expect(sharpMock).not.toHaveBeenCalled();
  });
});
