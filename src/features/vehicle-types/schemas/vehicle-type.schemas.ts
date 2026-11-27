import { z } from "zod";

export const vehicleTypeSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Nama tipe kendaraan wajib diisi.")
    .max(50, "Nama maksimal 50 karakter."),
  description: z
    .string()
    .trim()
    .max(255, "Deskripsi maksimal 255 karakter.")
    .optional(),
});

export type VehicleTypeFormValues = z.infer<typeof vehicleTypeSchema>;
