export interface ArtworkDTO {
  id: string;
  projectId: string;
  title: string;
  medium: string;
  dimensions: string;
  year: number | null;
  imageUrl: string;
  thumbnailUrl: string | null;
  description: string | null;
  order: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateArtworkInput {
  projectId: string;
  title: string;
  medium?: string;
  dimensions?: string;
  year?: number;
  imageUrl: string;
  thumbnailUrl?: string;
  description?: string;
}

export interface UpdateArtworkInput {
  title?: string;
  medium?: string;
  dimensions?: string;
  year?: number;
  imageUrl?: string;
  thumbnailUrl?: string | null;
  description?: string | null;
  order?: number;
}
