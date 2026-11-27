import { z } from "zod";

export const mediaMetadataSchema = z.object({
  label: z
    .string()
    .trim()
    .max(50, "Label maksimal 50 karakter.")
    .optional(),
  expires_at: z.string().trim().optional(),
});

export type MediaMetadataFormValues = z.infer<typeof mediaMetadataSchema>;
