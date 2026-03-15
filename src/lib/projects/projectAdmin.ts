import { z } from "zod";

const colorPattern = /^#[0-9A-Fa-f]{6}$/;

const trimString = (value: string) => value.trim();

const normalizeOptionalString = (value: string | undefined) => {
  if (value === undefined) {
    return undefined;
  }

  return value.trim();
};

export const generateProjectSlug = (value: string) => {
  const slug = value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .replace(/-{2,}/g, "-");

  return slug || "project";
};

const projectTitleSchema = z.string().transform(trimString).pipe(z.string().min(1));
const projectColorSchema = z.string().transform(trimString).pipe(z.string().regex(colorPattern));

const normalizeSlugInput = (title: string | undefined, slug: string | undefined) => {
  const normalizedSlug = normalizeOptionalString(slug);

  if (normalizedSlug === undefined) {
    return title ? generateProjectSlug(title) : undefined;
  }

  if (normalizedSlug.length === 0) {
    return title ? generateProjectSlug(title) : undefined;
  }

  return generateProjectSlug(normalizedSlug);
};

const normalizeThumbnailUrl = (value: string | null | undefined) => {
  if (value === undefined || value === null) {
    return value;
  }

  return value.length === 0 ? null : value;
};

const thumbnailUrlSchema = z
  .string()
  .trim()
  .refine((value) => value.length === 0 || URL.canParse(value), {
    message: "Invalid URL",
  });

export const createProjectSchema = z
  .object({
    title: projectTitleSchema,
    slug: z.string().optional().default(""),
    description: z.string().optional().default("").transform(trimString),
    year: z.coerce.number().int(),
    color: projectColorSchema,
  })
  .strict()
  .transform((data) => ({
    title: data.title,
    slug: normalizeSlugInput(data.title, data.slug) ?? generateProjectSlug(data.title),
    description: data.description,
    year: data.year,
    color: data.color,
  }));

export const updateProjectSchema = z
  .object({
    title: projectTitleSchema.optional(),
    slug: z.string().optional(),
    description: z.string().optional().transform(normalizeOptionalString),
    year: z.coerce.number().int().optional(),
    color: projectColorSchema.optional(),
    thumbnailUrl: z.union([thumbnailUrlSchema, z.null()]).optional().transform(normalizeThumbnailUrl),
    order: z.coerce.number().int().optional(),
    isPublished: z.boolean().optional(),
  })
  .strict()
  .transform((data) => {
    const slug = normalizeSlugInput(data.title, data.slug);

    return {
      ...data,
      description: data.description,
      slug,
    };
  });

export const reorderProjectsSchema = z
  .object({
    ids: z.array(z.string().transform(trimString).pipe(z.string().min(1))).min(1),
  })
  .strict();

export type CreateProjectPayload = z.infer<typeof createProjectSchema>;
export type UpdateProjectPayload = z.infer<typeof updateProjectSchema>;
