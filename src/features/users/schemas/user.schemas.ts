import { z } from "zod";

const emailField = z
  .string()
  .trim()
  .min(1, "Email wajib diisi.")
  .max(255, "Email maksimal 255 karakter.")
  .pipe(z.email("Format email tidak valid."));

export const createUserSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Nama wajib diisi.")
    .max(255, "Nama maksimal 255 karakter."),
  email: emailField,
  password: z.string().min(8, "Kata sandi minimal 8 karakter."),
  roles: z.array(z.string()).min(1, "Pilih minimal satu role."),
});

export const updateUserSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Nama wajib diisi.")
    .max(255, "Nama maksimal 255 karakter."),
  email: emailField,
  password: z
    .string()
    .refine(
      (val) => val === "" || val.length >= 8,
      "Kata sandi minimal 8 karakter jika diisi."
    ),
  roles: z.array(z.string()).min(1, "Pilih minimal satu role."),
});

export type UserFormValues = z.infer<typeof updateUserSchema>;
