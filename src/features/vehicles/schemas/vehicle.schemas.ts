import { z } from "zod";

const maxYear = new Date().getFullYear() + 1;

export const vehicleSchema = z.object({
  vehicle_type_id: z
    .string()
    .trim()
    .min(1, "Tipe kendaraan wajib dipilih."),
  code: z
    .string()
    .trim()
    .min(1, "Kode unit wajib diisi.")
    .max(30, "Kode unit maksimal 30 karakter."),
  name: z
    .string()
    .trim()
    .min(1, "Nama kendaraan wajib diisi.")
    .max(100, "Nama kendaraan maksimal 100 karakter."),
  plate_number: z
    .string()
    .trim()
    .min(1, "Nomor polisi wajib diisi.")
    .max(20, "Nomor polisi maksimal 20 karakter."),
  seat_capacity: z.coerce
    .number()
    .int("Kapasitas kursi harus bilangan bulat.")
    .min(1, "Kapasitas minimal 1 kursi."),
  year: z
    .union([
      z.literal(""),
      z.coerce
        .number()
        .int("Tahun harus bilangan bulat.")
        .min(1900, "Tahun minimal 1900.")
        .max(maxYear, `Tahun maksimal ${maxYear}.`),
    ])
    .optional(),
  is_active: z.boolean(),
  notes: z.string().optional(),
});

export type VehicleFormValues = z.infer<typeof vehicleSchema>;
export type VehicleFormInputValues = z.input<typeof vehicleSchema>;
