import { eq } from "drizzle-orm";

import { db } from "@/lib/db/client";
import { artistProfile } from "@/lib/db/schema";
import type { ArtistProfileDTO, UpdateArtistInput } from "@/types/artist";

import type { IArtistRepository } from "./interfaces";

const mapArtistProfile = (
  profile: typeof artistProfile.$inferSelect,
): ArtistProfileDTO => ({
  id: profile.id,
  name: profile.name,
  bio: profile.bio,
  education: profile.education,
  exhibitions: profile.exhibitions,
  awards: profile.awards,
  profileImageUrl: profile.profileImageUrl ?? null,
  contacts: profile.contacts,
});

export class ArtistRepository implements IArtistRepository {
  async get(): Promise<ArtistProfileDTO | null> {
    const [profile] = await db.select().from(artistProfile).limit(1);

    return profile ? mapArtistProfile(profile) : null;
  }

  async upsert(input: UpdateArtistInput): Promise<ArtistProfileDTO> {
    const [existingProfile] = await db.select().from(artistProfile).limit(1);

    if (existingProfile) {
      const [updatedProfile] = await db
        .update(artistProfile)
        .set({ ...input, updatedAt: new Date() })
        .where(eq(artistProfile.id, existingProfile.id))
        .returning();

      return mapArtistProfile(updatedProfile);
    }

    const [createdProfile] = await db
      .insert(artistProfile)
      .values({
        name: input.name ?? "Nakyung",
        bio: input.bio ?? "",
        education: input.education ?? [],
        exhibitions: input.exhibitions ?? [],
        awards: input.awards ?? [],
        profileImageUrl: input.profileImageUrl ?? null,
        contacts: input.contacts ?? {},
      })
      .returning();

    return mapArtistProfile(createdProfile);
  }
}
