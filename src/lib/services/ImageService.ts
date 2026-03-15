import fs from "node:fs/promises";
import path from "node:path";

import sharp from "sharp";

const UPLOAD_DIR = process.env.UPLOAD_DIR ?? "./public/uploads";
const THUMBNAIL_WIDTH = 400;
const DISPLAY_MAX_WIDTH = 1920;
const PROJECT_SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

const getRelativeAssetPath = (filePath: string): string =>
  filePath.replace(/^public/, "");

const isErrnoException = (error: unknown): error is NodeJS.ErrnoException =>
  error instanceof Error && "code" in error;

export const assertValidProjectSlug = (projectSlug: string): string => {
  const normalizedProjectSlug = projectSlug.trim();

  if (!PROJECT_SLUG_PATTERN.test(normalizedProjectSlug)) {
    throw new Error("Invalid project slug");
  }

  return normalizedProjectSlug;
};

export class ImageService {
  async processUpload(
    buffer: Buffer,
    filename: string,
    projectSlug: string,
  ): Promise<{ imageUrl: string; thumbnailUrl: string }> {
    const safeProjectSlug = assertValidProjectSlug(projectSlug);
    const directory = path.join(UPLOAD_DIR, "artworks", safeProjectSlug);
    await fs.mkdir(directory, { recursive: true });

    const baseName = path.parse(filename).name;
    const timestamp = Date.now();

    const imageName = `${baseName}-${timestamp}.webp`;
    const imagePath = path.join(directory, imageName);
    await sharp(buffer)
      .resize(DISPLAY_MAX_WIDTH, null, { withoutEnlargement: true })
      .webp({ quality: 85 })
      .toFile(imagePath);

    const thumbnailName = `${baseName}-${timestamp}-thumb.webp`;
    const thumbnailPath = path.join(directory, thumbnailName);
    await sharp(buffer)
      .resize(THUMBNAIL_WIDTH)
      .webp({ quality: 75 })
      .toFile(thumbnailPath);

    return {
      imageUrl: getRelativeAssetPath(imagePath),
      thumbnailUrl: getRelativeAssetPath(thumbnailPath),
    };
  }

  async deleteImage(imageUrl: string): Promise<void> {
    const relativePath = imageUrl.startsWith("/") ? imageUrl.slice(1) : imageUrl;
    const filePath = path.join("./public", relativePath.replace(/^public\//, ""));

    try {
      await fs.unlink(filePath);
    } catch (error) {
      if (isErrnoException(error) && error.code === "ENOENT") {
        return;
      }

      throw error;
    }
  }
}
