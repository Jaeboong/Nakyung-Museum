import Image from "next/image";

import type { ArtistContactLinks, ArtistExhibition, ArtistProfileDTO } from "@/types/artist";

type ArtistProfileProps = {
  profile: ArtistProfileDTO | null;
};

type ContactItem = {
  label: string;
  value: string;
  href: string;
};

type EditorialSection = {
  heading: string;
  items: Array<string | ArtistExhibition>;
  renderItem: (item: string | ArtistExhibition) => string;
};

const trimValue = (value?: string | null) => value?.trim() ?? "";

const normalizeList = (items: string[] | undefined) => items?.map((item) => item.trim()).filter(Boolean) ?? [];

const normalizeExhibitions = (items: ArtistExhibition[] | undefined) =>
  items?.filter((item) => item.title.trim() && item.venue.trim()) ?? [];

const toSocialHref = (platform: "instagram" | "behance", value: string) => {
  const normalizedValue = trimValue(value);

  if (!normalizedValue) {
    return "";
  }

  if (/^https?:\/\//i.test(normalizedValue)) {
    return normalizedValue;
  }

  if (/^www\./i.test(normalizedValue)) {
    return `https://${normalizedValue}`;
  }

  const handle = normalizedValue.replace(/^@/, "");
  const baseUrl = platform === "instagram" ? "https://www.instagram.com/" : "https://www.behance.net/";

  return `${baseUrl}${handle}`;
};

const toContactItems = (contacts: ArtistContactLinks | undefined): ContactItem[] => {
  if (!contacts) {
    return [];
  }

  const email = trimValue(contacts.email);
  const instagram = trimValue(contacts.instagram);
  const behance = trimValue(contacts.behance);

  return [
    email
      ? {
          label: "Email",
          value: email,
          href: email.startsWith("mailto:") ? email : `mailto:${email}`,
        }
      : null,
    instagram
      ? {
          label: "Instagram",
          value: instagram,
          href: toSocialHref("instagram", instagram),
        }
      : null,
    behance
      ? {
          label: "Behance",
          value: behance,
          href: toSocialHref("behance", behance),
        }
      : null,
  ].filter((item): item is ContactItem => Boolean(item?.href));
};

const getInitials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("") || "NK";

const isRootRelativePath = (value: string) => value.startsWith("/");

const isRemoteImageUrl = (value: string) => /^https?:\/\//i.test(value);

export default function ArtistProfile({ profile }: ArtistProfileProps) {
  const name = trimValue(profile?.name) || "Na Kyung";
  const bio =
    trimValue(profile?.bio) ||
    "A fuller biographical note has not yet been placed on view. This room keeps the artist's archive quiet and intentional until the record is ready.";
  const education = normalizeList(profile?.education);
  const exhibitions = normalizeExhibitions(profile?.exhibitions);
  const awards = normalizeList(profile?.awards);
  const contactItems = toContactItems(profile?.contacts);
  const profileImageUrl = trimValue(profile?.profileImageUrl);
  const shouldRenderProfileImage = isRootRelativePath(profileImageUrl) || isRemoteImageUrl(profileImageUrl);
  const editorialSections: EditorialSection[] = [
    {
      heading: "Education",
      items: education,
      renderItem: (item: string | ArtistExhibition) => String(item),
    },
    {
      heading: "Exhibitions",
      items: exhibitions,
      renderItem: (item: string | ArtistExhibition) =>
        typeof item === "string" ? item : `${item.year} - ${item.title}, ${item.venue}`,
    },
    {
      heading: "Awards",
      items: awards,
      renderItem: (item: string | ArtistExhibition) => String(item),
    },
  ].filter((section) => section.items.length > 0);

  return (
    <div className="flex flex-col gap-10 lg:gap-14">
      <section
        data-testid="about-hero"
        className="grid gap-6 lg:grid-cols-[minmax(22rem,0.88fr)_minmax(0,1.12fr)] lg:items-stretch lg:gap-8"
      >
        <div className="group relative overflow-hidden rounded-[2.75rem] border border-[var(--public-border)] bg-[var(--public-surface)] p-3 shadow-[var(--public-shadow)] backdrop-blur-xl">
          <div aria-hidden className="absolute inset-0">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(255,255,255,0.12),transparent_32%),linear-gradient(160deg,rgba(255,255,255,0.04),rgba(8,8,8,0.96))]" />
            <div className="absolute inset-0 bg-[linear-gradient(180deg,transparent,rgba(0,0,0,0.36))]" />
          </div>

          <div className="relative overflow-hidden rounded-[2.1rem] border border-[var(--public-border)] bg-[linear-gradient(180deg,rgba(16,16,16,0.84),rgba(6,6,6,0.98))]">
            <div className="absolute left-5 top-5 z-10 rounded-full border border-[var(--public-border)] bg-[rgba(8,8,8,0.7)] px-3 py-2">
              <p className="public-index text-[var(--public-text)]">Artist Visual</p>
            </div>

            <div className="relative min-h-[31rem] sm:min-h-[37rem] lg:min-h-[42rem]">
              {shouldRenderProfileImage ? (
                <Image
                  alt={`${name} portrait`}
                  className="object-cover transition duration-500 group-hover:scale-[1.02]"
                  fill
                  priority
                  sizes="(min-width: 1280px) 34rem, (min-width: 1024px) 40vw, 100vw"
                  src={profileImageUrl}
                  unoptimized={isRemoteImageUrl(profileImageUrl)}
                />
              ) : (
                <div className="flex h-full min-h-[31rem] items-end bg-[radial-gradient(circle_at_top,rgba(255,255,255,0.12),transparent_34%),linear-gradient(145deg,rgba(186,162,125,0.22),rgba(9,9,9,0.98)_58%)] p-7 sm:p-9 lg:p-10">
                  <div>
                    <p className="public-kicker">Artist Mark</p>
                    <p className="mt-6 font-[var(--font-public-display)] text-7xl leading-none tracking-[-0.06em] text-[var(--public-text)] sm:text-8xl lg:text-[7rem]">
                      {getInitials(name)}
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="public-panel relative overflow-hidden rounded-[2.5rem] px-7 py-8 sm:px-9 sm:py-9 lg:px-10 lg:py-10">
          <div className="absolute inset-x-0 top-0 h-px bg-[linear-gradient(90deg,transparent,var(--public-highlight),transparent)]" />

          <div className="grid h-full gap-8 lg:grid-rows-[auto_1fr_auto]">
            <div className="flex items-start justify-between gap-6 border-b border-[var(--public-border)] pb-6">
              <div>
                <p className="public-kicker">Artist Profile</p>
                <h1 className="mt-5 font-[var(--font-public-display)] text-6xl leading-[0.88] tracking-[-0.06em] text-[var(--public-text)] sm:text-7xl lg:text-[6rem]">
                  {name}
                </h1>
              </div>
              <p className="public-index pt-1">004 / About</p>
            </div>

            <div className="grid gap-8 lg:grid-cols-[minmax(0,1.1fr)_11rem] lg:items-start">
              <p className="text-lg leading-9 text-[var(--public-muted-strong)] sm:text-xl sm:leading-10">
                {bio}
              </p>

              <div className="border-l border-[var(--public-border)] pl-5">
                <p className="public-kicker">Archive Notes</p>
                <div className="mt-4 grid gap-4 text-sm text-[var(--public-muted-strong)]">
                  <div>
                    <p className="public-index">Edu</p>
                    <p className="mt-2 text-[var(--public-text)]">{education.length || "-"}</p>
                  </div>
                  <div>
                    <p className="public-index">Exh</p>
                    <p className="mt-2 text-[var(--public-text)]">{exhibitions.length || "-"}</p>
                  </div>
                  <div>
                    <p className="public-index">Awd</p>
                    <p className="mt-2 text-[var(--public-text)]">{awards.length || "-"}</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="grid gap-3 border-t border-[var(--public-border)] pt-6 text-sm text-[var(--public-muted-strong)] sm:grid-cols-2">
              <p>Biography, selected history, and contact details gather here as a reading room for the museum archive.</p>
              <p className="sm:text-right">If a detail is not yet public, the page stays spare until the record is ready to be shown.</p>
            </div>
          </div>
        </div>
      </section>

      <section
        data-testid="about-bio"
        className="grid gap-6 lg:grid-cols-[minmax(0,1.15fr)_minmax(22rem,0.85fr)] lg:gap-8"
      >
        <div className="public-panel rounded-[2.5rem] px-7 py-8 sm:px-9 sm:py-9 lg:px-10 lg:py-10">
          <p className="public-kicker">Biography</p>
          <p className="mt-6 font-[var(--font-public-display)] text-4xl leading-[1.02] tracking-[-0.045em] text-[var(--public-text)] sm:text-5xl lg:text-[3.8rem]">
            {bio}
          </p>
        </div>

        <div className="grid gap-6">
          {editorialSections.length > 0 ? (
            editorialSections.map((section) => (
              <section
                key={section.heading}
                className="rounded-[2rem] border border-[var(--public-border)] bg-[linear-gradient(180deg,rgba(18,18,18,0.86),rgba(9,9,9,0.96))] px-6 py-6 sm:px-7 sm:py-7"
              >
                <p className="public-kicker">{section.heading}</p>
                <ul className="mt-5 grid gap-4 text-sm leading-7 text-[var(--public-muted-strong)]">
                  {section.items.map((item) => (
                    <li key={section.renderItem(item)} className="border-b border-[var(--public-border)] pb-4 last:border-b-0 last:pb-0">
                      {section.renderItem(item)}
                    </li>
                  ))}
                </ul>
              </section>
            ))
          ) : (
            <section className="public-panel rounded-[2rem] border-dashed px-6 py-8 sm:px-7 sm:py-9">
              <p className="public-index">Selected history</p>
              <p className="mt-4 font-[var(--font-public-display)] text-3xl leading-tight text-[var(--public-text)] sm:text-4xl">
                Selected history is not yet on view.
              </p>
              <p className="mt-4 text-sm leading-7 text-[var(--public-muted-strong)]">
                Education, exhibitions, and awards will appear here once the museum record is ready
                for public display.
              </p>
            </section>
          )}
        </div>
      </section>

      <section
        data-testid="about-contacts"
        className="rounded-[2.5rem] border border-[var(--public-border)] bg-[linear-gradient(180deg,rgba(17,17,17,0.9),rgba(8,8,8,0.98))] px-7 py-8 sm:px-9 sm:py-9 lg:px-10 lg:py-10"
      >
        <div className="grid gap-6 lg:grid-cols-[minmax(0,0.9fr)_minmax(22rem,1.1fr)] lg:items-end lg:gap-8">
          <div>
            <p className="public-kicker">Contact / Social</p>
            <h2 className="mt-5 font-[var(--font-public-display)] text-5xl leading-[0.92] tracking-[-0.05em] text-[var(--public-text)] sm:text-6xl">
              Continue the conversation.
            </h2>
          </div>

          {contactItems.length > 0 ? (
            <div className="grid gap-3 sm:grid-cols-3">
              {contactItems.map((item) => (
                <a
                  key={item.label}
                  className="group rounded-[1.75rem] border border-[var(--public-border)] bg-[var(--public-surface)] px-5 py-5 transition duration-300 hover:border-[var(--public-border-strong)] hover:bg-[var(--public-hover)]"
                  href={item.href}
                  rel={item.href.startsWith("mailto:") ? undefined : "noreferrer"}
                  target={item.href.startsWith("mailto:") ? undefined : "_blank"}
                >
                  <p className="public-index">{item.label}</p>
                  <p className="mt-4 break-all text-sm leading-7 text-[var(--public-text)] transition duration-300 group-hover:translate-x-1">
                    {item.value}
                  </p>
                </a>
              ))}
            </div>
          ) : (
            <div className="public-panel rounded-[2rem] border-dashed px-6 py-7 text-sm leading-7 text-[var(--public-muted-strong)]">
              Public contact details have not yet been placed on view.
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
