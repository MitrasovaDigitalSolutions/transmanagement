import { z } from "zod";

export const crewSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Nama crew wajib diisi.")
    .max(100, "Nama maksimal 100 karakter."),
  nik: z
    .string()
    .trim()
    .refine(
      (val) => val === "" || /^\d{16}$/.test(val),
      "NIK harus terdiri dari tepat 16 digit angka."
    )
    .optional(),
  phone: z
    .string()
    .trim()
    .max(30, "Nomor telepon maksimal 30 karakter.")
    .optional(),
  sim_number: z
    .string()
    .trim()
    .max(30, "Nomor SIM maksimal 30 karakter.")
    .optional(),
  sim_type: z.enum(["", "A", "B1", "B2", "C"]).optional(),
  sim_expires_at: z.string().trim().optional(),
  address: z.string().trim().optional(),
  is_active: z.boolean(),
});

export type CrewFormValues = z.infer<typeof crewSchema>;
