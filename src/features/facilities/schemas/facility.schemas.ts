import { z } from "zod";

export const facilitySchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Nama fasilitas wajib diisi.")
    .max(50, "Nama fasilitas maksimal 50 karakter."),
  description: z
    .string()
    .trim()
    .max(255, "Deskripsi maksimal 255 karakter.")
    .optional(),
  is_active: z.boolean(),
});

export type FacilityFormValues = z.infer<typeof facilitySchema>;
