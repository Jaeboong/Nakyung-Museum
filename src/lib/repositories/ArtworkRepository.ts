import { asc, eq } from "drizzle-orm";

import { db } from "@/lib/db/client";
import { artworks } from "@/lib/db/schema";
import type {
  ArtworkDTO,
  CreateArtworkInput,
  UpdateArtworkInput,
} from "@/types/artwork";

import type { IArtworkRepository } from "./interfaces";

const mapArtwork = (artwork: typeof artworks.$inferSelect): ArtworkDTO => ({
  id: artwork.id,
  projectId: artwork.projectId,
  title: artwork.title,
  medium: artwork.medium ?? "",
  dimensions: artwork.dimensions ?? "",
  year: artwork.year ?? null,
  imageUrl: artwork.imageUrl,
  thumbnailUrl: artwork.thumbnailUrl ?? null,
  description: artwork.description ?? null,
  order: artwork.order,
  createdAt: artwork.createdAt,
  updatedAt: artwork.updatedAt,
});

export class ArtworkRepository implements IArtworkRepository {
  async findByProjectId(projectId: string): Promise<ArtworkDTO[]> {
    const rows = await db
      .select()
      .from(artworks)
      .where(eq(artworks.projectId, projectId))
      .orderBy(asc(artworks.order), asc(artworks.createdAt));

    return rows.map(mapArtwork);
  }

  async findById(id: string): Promise<ArtworkDTO | null> {
    const [artwork] = await db
      .select()
      .from(artworks)
      .where(eq(artworks.id, id))
      .limit(1);

    return artwork ? mapArtwork(artwork) : null;
  }

  async create(input: CreateArtworkInput): Promise<ArtworkDTO> {
    const [artwork] = await db
      .insert(artworks)
      .values({
        ...input,
        medium: input.medium ?? "",
        dimensions: input.dimensions ?? "",
        description: input.description ?? null,
        thumbnailUrl: input.thumbnailUrl ?? null,
      })
      .returning();

    return mapArtwork(artwork);
  }

  async update(id: string, input: UpdateArtworkInput): Promise<ArtworkDTO> {
    const [artwork] = await db
      .update(artworks)
      .set({ ...input, updatedAt: new Date() })
      .where(eq(artworks.id, id))
      .returning();

    if (!artwork) {
      throw new Error(`Artwork not found: ${id}`);
    }

    return mapArtwork(artwork);
  }

  async delete(id: string): Promise<void> {
    await db.delete(artworks).where(eq(artworks.id, id));
  }

  async reorder(ids: string[]): Promise<void> {
    await db.transaction(async (tx) => {
      for (const [index, id] of ids.entries()) {
        await tx
          .update(artworks)
          .set({ order: index, updatedAt: new Date() })
          .where(eq(artworks.id, id));
      }
    });
  }
}
