import type { ArtworkDTO } from "@/types/artwork";

export type ArtworkFormDraft = {
  title: string;
  medium: string;
  dimensions: string;
  year: string;
  description: string;
};

export type ArtworkFormErrors = Partial<Record<keyof ArtworkFormDraft | "form", string>>;

export const createArtworkFormDraft = (artwork?: ArtworkDTO): ArtworkFormDraft => {
  if (!artwork) {
    return {
      title: "",
      medium: "",
      dimensions: "",
      year: "",
      description: "",
    };
  }

  return {
    title: artwork.title,
    medium: artwork.medium,
    dimensions: artwork.dimensions,
    year: artwork.year === null ? "" : String(artwork.year),
    description: artwork.description ?? "",
  };
};

export const reorderArtworks = (
  artworks: ArtworkDTO[],
  activeId: string,
  overId: string,
): ArtworkDTO[] => {
  if (activeId === overId) {
    return artworks;
  }

  const activeIndex = artworks.findIndex((artwork) => artwork.id === activeId);
  const overIndex = artworks.findIndex((artwork) => artwork.id === overId);

  if (activeIndex < 0 || overIndex < 0) {
    return artworks;
  }

  const nextArtworks = [...artworks];
  const [activeArtwork] = nextArtworks.splice(activeIndex, 1);
  nextArtworks.splice(overIndex, 0, activeArtwork);

  return nextArtworks.map((artwork, index) => ({
    ...artwork,
    order: index,
  }));
};
