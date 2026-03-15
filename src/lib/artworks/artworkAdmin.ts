import { z } from "zod";

const trimString = (value: string) => value.trim();

const normalizeOptionalString = (value: string | undefined) => {
  if (value === undefined) {
    return undefined;
  }

  return value.trim();
};

const normalizeNullableOptionalString = (value: string | null | undefined) => {
  if (value === undefined || value === null) {
    return value;
  }

  const normalizedValue = value.trim();

  return normalizedValue.length === 0 ? null : normalizedValue;
};

const requiredTrimmedStringSchema = z.string().transform(trimString).pipe(z.string().min(1));

export const createArtworkSchema = z
  .object({
    projectId: requiredTrimmedStringSchema,
    title: requiredTrimmedStringSchema,
    medium: z.string().optional().transform(normalizeOptionalString),
    dimensions: z.string().optional().transform(normalizeOptionalString),
    year: z.coerce.number().int().optional(),
    imageUrl: requiredTrimmedStringSchema,
    thumbnailUrl: z.string().optional().transform(normalizeOptionalString),
    description: z.string().optional().transform(normalizeOptionalString),
  })
  .strict();

export const updateArtworkSchema = z
  .object({
    title: requiredTrimmedStringSchema.optional(),
    medium: z.string().optional().transform(normalizeOptionalString),
    dimensions: z.string().optional().transform(normalizeOptionalString),
    year: z.coerce.number().int().optional(),
    imageUrl: requiredTrimmedStringSchema.optional(),
    thumbnailUrl: z
      .union([z.string(), z.null()])
      .optional()
      .transform(normalizeNullableOptionalString),
    description: z
      .union([z.string(), z.null()])
      .optional()
      .transform(normalizeNullableOptionalString),
    order: z.coerce.number().int().optional(),
  })
  .strict();

export const reorderArtworksSchema = z
  .object({
    ids: z.array(z.string().transform(trimString).pipe(z.string().min(1))).min(1),
  })
  .strict();

export type CreateArtworkPayload = z.infer<typeof createArtworkSchema>;
export type UpdateArtworkPayload = z.infer<typeof updateArtworkSchema>;
