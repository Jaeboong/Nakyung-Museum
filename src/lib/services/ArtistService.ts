import { ArtistRepository } from "@/lib/repositories/ArtistRepository";
import type { IArtistRepository } from "@/lib/repositories/interfaces";
import type { ArtistContactLinks, ArtistExhibition, ArtistProfileDTO, UpdateArtistInput } from "@/types/artist";

const normalizeOptionalString = (value: string | undefined) => value?.trim();

const normalizeOptionalContactValue = (value: string | undefined) => {
  const normalizedValue = normalizeOptionalString(value);

  if (!normalizedValue) {
    return undefined;
  }

  return normalizedValue;
};

const normalizeContacts = (contacts: ArtistContactLinks | undefined): ArtistContactLinks | undefined => {
  if (!contacts) {
    return undefined;
  }

  return {
    email: normalizeOptionalContactValue(contacts.email),
    instagram: normalizeOptionalContactValue(contacts.instagram),
    behance: normalizeOptionalContactValue(contacts.behance),
  };
};

const normalizeExhibitions = (exhibitions: ArtistExhibition[] | undefined) =>
  exhibitions?.map((exhibition) => ({
    title: exhibition.title.trim(),
    year: exhibition.year,
    venue: exhibition.venue.trim(),
  }));

const normalizeUpdateArtistInput = (input: UpdateArtistInput): UpdateArtistInput => ({
  ...input,
  name: input.name?.trim(),
  bio: input.bio?.trim(),
  education: input.education?.map((item) => item.trim()),
  exhibitions: normalizeExhibitions(input.exhibitions),
  awards: input.awards?.map((item) => item.trim()),
  profileImageUrl: input.profileImageUrl?.trim() ?? input.profileImageUrl,
  contacts: normalizeContacts(input.contacts),
});

export class ArtistService {
  constructor(private readonly repository: IArtistRepository = new ArtistRepository()) {}

  async getProfile(): Promise<ArtistProfileDTO | null> {
    return this.repository.get();
  }

  async upsertProfile(input: UpdateArtistInput): Promise<ArtistProfileDTO> {
    return this.repository.upsert(normalizeUpdateArtistInput(input));
  }
}
