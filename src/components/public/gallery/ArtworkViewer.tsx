import Image from "next/image";

type ArtworkViewerProps = {
  title: string;
  imageUrl: string;
  index: number;
  accentColor: string;
};

export default function ArtworkViewer({ title, imageUrl, index, accentColor }: ArtworkViewerProps) {
  const layout = index % 2 === 0 ? "monolith" : "horizon";

  return (
    <figure
      data-layout={layout}
      data-testid="artwork-viewer"
      className="group relative overflow-hidden rounded-[2.5rem] border border-[var(--public-border)] bg-[var(--public-surface)] p-3 shadow-[var(--public-shadow)] backdrop-blur-xl"
    >
      <div aria-hidden className="absolute inset-0">
        <div
          className="absolute inset-0"
          style={{
            background: `linear-gradient(150deg, ${accentColor}22 0%, rgba(10, 10, 10, 0.18) 34%, rgba(6, 6, 6, 0.96) 100%)`,
          }}
        />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(255,255,255,0.04),transparent_28%,rgba(0,0,0,0.36)_100%)]" />
      </div>

      <div className="relative overflow-hidden rounded-[2rem] border border-[var(--public-border)] bg-[var(--public-bg-deep)]">
        <div className="absolute left-5 top-5 z-10 rounded-full border border-[var(--public-border)] bg-[rgba(10,10,10,0.68)] px-3 py-2">
          <p className="public-index text-[var(--public-text)]">{String(index + 1).padStart(2, "0")}</p>
        </div>

        <div className="relative min-h-[34rem] sm:min-h-[40rem] lg:min-h-[48rem]">
          <Image
            alt={title}
            className="object-contain p-6 transition duration-500 group-hover:scale-[1.01] sm:p-8 lg:p-10"
            fill
            priority={index === 0}
            sizes="(min-width: 1280px) 1100px, (min-width: 1024px) 88vw, 100vw"
            src={imageUrl}
            unoptimized
          />
        </div>
      </div>
    </figure>
  );
}
