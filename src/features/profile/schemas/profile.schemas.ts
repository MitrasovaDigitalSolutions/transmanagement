import { z } from "zod";

export const profileSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Nama wajib diisi.")
    .max(255, "Nama maksimal 255 karakter."),
  email: z
    .string()
    .trim()
    .min(1, "Email wajib diisi.")
    .max(255, "Email maksimal 255 karakter.")
    .pipe(z.email("Format email tidak valid.")),
  password: z
    .string()
    .refine(
      (val) => val === "" || val.length >= 8,
      "Kata sandi baru minimal 8 karakter."
    ),
});

export type ProfileFormValues = z.infer<typeof profileSchema>;
