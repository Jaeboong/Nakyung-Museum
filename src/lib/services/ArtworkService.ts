import { ArtworkRepository } from "@/lib/repositories/ArtworkRepository";
import type { IArtworkRepository } from "@/lib/repositories/interfaces";
import type {
  ArtworkDTO,
  CreateArtworkInput,
  UpdateArtworkInput,
} from "@/types/artwork";

const normalizeCreateArtworkInput = (
  input: CreateArtworkInput,
): CreateArtworkInput => ({
  ...input,
  title: input.title.trim(),
  medium: input.medium?.trim(),
  dimensions: input.dimensions?.trim(),
  imageUrl: input.imageUrl.trim(),
  thumbnailUrl: input.thumbnailUrl?.trim(),
  description: input.description?.trim(),
});

const normalizeUpdateArtworkInput = (
  input: UpdateArtworkInput,
): UpdateArtworkInput => ({
  ...input,
  title: input.title?.trim(),
  medium: input.medium?.trim(),
  dimensions: input.dimensions?.trim(),
  imageUrl: input.imageUrl?.trim(),
  thumbnailUrl: input.thumbnailUrl?.trim() ?? input.thumbnailUrl,
  description: input.description?.trim() ?? input.description,
});

const INVALID_ARTWORK_ORDER_ERROR = "Invalid artwork order payload";

export class ArtworkService {
  constructor(private readonly repository: IArtworkRepository = new ArtworkRepository()) {}

  async listArtworksByProject(projectId: string): Promise<ArtworkDTO[]> {
    return this.repository.findByProjectId(projectId);
  }

  async getArtworkById(id: string): Promise<ArtworkDTO | null> {
    return this.repository.findById(id);
  }

  async createArtwork(input: CreateArtworkInput): Promise<ArtworkDTO> {
    return this.repository.create(normalizeCreateArtworkInput(input));
  }

  async updateArtwork(id: string, input: UpdateArtworkInput): Promise<ArtworkDTO> {
    return this.repository.update(id, normalizeUpdateArtworkInput(input));
  }

  async deleteArtwork(id: string): Promise<void> {
    await this.repository.delete(id);
  }

  async reorderArtworks(ids: string[]): Promise<void> {
    const uniqueIds = new Set(ids);

    if (uniqueIds.size !== ids.length) {
      throw new Error(INVALID_ARTWORK_ORDER_ERROR);
    }

    const artworks = await Promise.all(ids.map((id) => this.repository.findById(id)));
    const firstArtwork = artworks[0];

    if (!firstArtwork || artworks.some((artwork) => !artwork || artwork.projectId !== firstArtwork.projectId)) {
      throw new Error(INVALID_ARTWORK_ORDER_ERROR);
    }

    const projectArtworks = await this.repository.findByProjectId(firstArtwork.projectId);

    if (projectArtworks.length !== ids.length) {
      throw new Error(INVALID_ARTWORK_ORDER_ERROR);
    }

    const projectArtworkIds = new Set(projectArtworks.map((artwork) => artwork.id));

    if (ids.some((id) => !projectArtworkIds.has(id))) {
      throw new Error(INVALID_ARTWORK_ORDER_ERROR);
    }

    await this.repository.reorder(ids);
  }
}
