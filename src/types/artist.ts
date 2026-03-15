export interface ArtistExhibition {
  title: string;
  year: number;
  venue: string;
}

export interface ArtistContactLinks {
  email?: string;
  instagram?: string;
  behance?: string;
}

export interface ArtistProfileDTO {
  id: string;
  name: string;
  bio: string;
  education: string[];
  exhibitions: ArtistExhibition[];
  awards: string[];
  profileImageUrl: string | null;
  contacts: ArtistContactLinks;
}

export interface UpdateArtistInput {
  name?: string;
  bio?: string;
  education?: string[];
  exhibitions?: ArtistExhibition[];
  awards?: string[];
  profileImageUrl?: string | null;
  contacts?: ArtistContactLinks;
}
