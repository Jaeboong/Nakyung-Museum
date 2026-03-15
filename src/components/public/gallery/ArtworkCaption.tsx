type ArtworkCaptionProps = {
  index: number;
  title: string;
  medium: string;
  dimensions: string;
  year: number | null;
  description: string | null;
};

export default function ArtworkCaption({
  index,
  title,
  medium,
  dimensions,
  year,
  description,
}: ArtworkCaptionProps) {
  const metadata = [
    { label: "Medium", value: medium },
    { label: "Dimensions", value: dimensions },
    { label: "Year", value: year ? String(year) : null },
  ].filter((item) => Boolean(item.value));

  return (
    <section
      data-testid="artwork-caption"
      className="public-panel rounded-[2rem] px-6 py-6 sm:px-8 sm:py-8"
    >
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(18rem,0.9fr)] lg:gap-10">
        <div>
          <p className="public-index">{String(index + 1).padStart(2, "0")} / Artwork</p>
          <h2 className="mt-4 font-[var(--font-public-display)] text-4xl leading-[0.92] tracking-[-0.045em] text-[var(--public-text)] sm:text-5xl">
            {title}
          </h2>
          {description ? (
            <p className="mt-4 max-w-3xl text-sm leading-8 text-[var(--public-muted-strong)]">
              {description}
            </p>
          ) : null}
        </div>

        <dl className="grid gap-5 border-t border-[var(--public-border)] pt-6 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0">
          {metadata.map((item) => (
            <div key={item.label}>
              <dt className="public-index">{item.label}</dt>
              <dd className="mt-3 text-sm leading-7 text-[var(--public-text)]">{item.value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
