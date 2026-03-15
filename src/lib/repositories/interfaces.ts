import type {
  ArtworkDTO,
  CreateArtworkInput,
  UpdateArtworkInput,
} from "@/types/artwork";
import type { ArtistProfileDTO, UpdateArtistInput } from "@/types/artist";
import type {
  CreateProjectInput,
  ProjectDTO,
  UpdateProjectInput,
} from "@/types/project";

export interface IProjectRepository {
  findAll(publishedOnly?: boolean): Promise<ProjectDTO[]>;
  findBySlug(slug: string): Promise<ProjectDTO | null>;
  findById(id: string): Promise<ProjectDTO | null>;
  create(input: CreateProjectInput): Promise<ProjectDTO>;
  update(id: string, input: UpdateProjectInput): Promise<ProjectDTO>;
  delete(id: string): Promise<void>;
  reorder(ids: string[]): Promise<void>;
}

export interface IArtworkRepository {
  findByProjectId(projectId: string): Promise<ArtworkDTO[]>;
  findById(id: string): Promise<ArtworkDTO | null>;
  create(input: CreateArtworkInput): Promise<ArtworkDTO>;
  update(id: string, input: UpdateArtworkInput): Promise<ArtworkDTO>;
  delete(id: string): Promise<void>;
  reorder(ids: string[]): Promise<void>;
}

export interface IArtistRepository {
  get(): Promise<ArtistProfileDTO | null>;
  upsert(input: UpdateArtistInput): Promise<ArtistProfileDTO>;
}
