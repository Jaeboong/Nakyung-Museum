export interface ProjectDTO {
  id: string;
  slug: string;
  title: string;
  description: string;
  year: number;
  color: string;
  thumbnailUrl: string | null;
  order: number;
  isPublished: boolean;
  artworkCount?: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateProjectInput {
  title: string;
  slug: string;
  description: string;
  year: number;
  color: string;
}

export interface UpdateProjectInput {
  title?: string;
  slug?: string;
  description?: string;
  year?: number;
  color?: string;
  thumbnailUrl?: string | null;
  order?: number;
  isPublished?: boolean;
}
