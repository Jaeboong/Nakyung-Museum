import { z } from "zod";

const trimString = (value: string) => value.trim();

const normalizeOptionalString = (value: string | undefined) => {
  if (value === undefined) {
    return undefined;
  }

  return value.trim();
};

const normalizeOptionalContactValue = (value: string | undefined) => {
  const normalizedValue = normalizeOptionalString(value);

  if (normalizedValue === undefined || normalizedValue.length === 0) {
    return undefined;
  }

  return normalizedValue;
};

const normalizeProfileImageUrl = (value: string | null | undefined) => {
  if (value === undefined || value === null) {
    return value;
  }

  const normalizedValue = value.trim();

  return normalizedValue.length === 0 ? null : normalizedValue;
};

const requiredTextSchema = z.string().transform(trimString).pipe(z.string().min(1));
const listItemSchema = z.string().transform(trimString).pipe(z.string().min(1));

const exhibitionSchema = z
  .object({
    title: requiredTextSchema,
    year: z.coerce.number().int(),
    venue: requiredTextSchema,
  })
  .strict();

const contactsSchema = z
  .object({
    email: z.string().optional().transform(normalizeOptionalContactValue),
    instagram: z.string().optional().transform(normalizeOptionalContactValue),
    behance: z.string().optional().transform(normalizeOptionalContactValue),
  })
  .strict();

export const updateProfileSchema = z
  .object({
    name: requiredTextSchema,
    bio: z.string().optional().transform(normalizeOptionalString),
    education: z.array(listItemSchema).optional(),
    exhibitions: z.array(exhibitionSchema).optional(),
    awards: z.array(listItemSchema).optional(),
    profileImageUrl: z
      .union([z.string(), z.null()])
      .optional()
      .transform(normalizeProfileImageUrl),
    contacts: contactsSchema.optional(),
  })
  .strict();

export type UpdateProfilePayload = z.infer<typeof updateProfileSchema>;
