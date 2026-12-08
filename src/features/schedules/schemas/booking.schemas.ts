import { z } from "zod";

const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;

function parseNonNegativeInt(raw: string): number {
  const digits = raw.replace(/[^\d]/g, "");
  if (!digits) return 0;
  return Number.parseInt(digits, 10);
}

export const bookingVehicleRowSchema = z.object({
  vehicle_id: z.string().min(1, "Kendaraan wajib dipilih"),
  driver_id: z.string(),
  kondektur_id: z.string(),
});

export const bookingSchema = z
  .object({
    customer_name: z
      .string()
      .trim()
      .min(1, "Nama customer wajib diisi")
      .max(100, "Nama customer maksimal 100 karakter"),
    customer_phone: z
      .string()
      .trim()
      .max(30, "Nomor telepon maksimal 30 karakter"),
    customer_email: z
      .string()
      .trim()
      .max(100, "Email maksimal 100 karakter")
      .refine(
        (val) => !val || z.email().safeParse(val).success,
        "Format email tidak valid"
      ),
    customer_address: z.string().trim(),
    marketing_id: z.string().min(1, "Marketing wajib dipilih"),
    start_date: z.string().min(1, "Tanggal mulai wajib diisi"),
    end_date: z.string().min(1, "Tanggal selesai wajib diisi"),
    departure_time: z
      .string()
      .refine(
        (val) => !val || TIME_PATTERN.test(val),
        "Format jam berangkat harus HH:mm"
      ),
    destination: z.string().trim().max(150, "Tujuan maksimal 150 karakter"),
    pickup_point: z
      .string()
      .trim()
      .max(150, "Titik jemput maksimal 150 karakter"),
    passenger_count: z
      .string()
      .trim()
      .refine(
        (val) => !val || (/^\d+$/.test(val) && Number.parseInt(val, 10) >= 1),
        "Jumlah penumpang minimal 1 orang"
      ),
    total_price: z
      .string()
      .trim()
      .refine(
        (val) => !val || /^\d+$/.test(val.replace(/[^\d]/g, "")),
        "Total harga harus berupa angka rupiah"
      ),
    dp_amount: z
      .string()
      .trim()
      .refine(
        (val) => !val || /^\d+$/.test(val.replace(/[^\d]/g, "")),
        "Nominal DP harus berupa angka rupiah"
      ),
    notes: z.string().trim(),
    facility_ids: z.array(z.number()),
    vehicles: z
      .array(bookingVehicleRowSchema)
      .min(1, "Minimal pilih 1 kendaraan"),
  })
  .superRefine((data, ctx) => {
    if (data.end_date && data.start_date && data.end_date < data.start_date) {
      ctx.addIssue({
        code: "custom",
        path: ["end_date"],
        message: "Tanggal selesai tidak boleh sebelum tanggal mulai",
      });
    }

    const totalPrice = parseNonNegativeInt(data.total_price);
    const dpAmount = data.dp_amount ? parseNonNegativeInt(data.dp_amount) : 0;
    if (dpAmount > totalPrice) {
      ctx.addIssue({
        code: "custom",
        path: ["dp_amount"],
        message: "Nominal DP tidak boleh melebihi total harga",
      });
    }

    const seenVehicles = new Set<string>();
    const seenCrews = new Set<string>();

    data.vehicles.forEach((row, index) => {
      if (row.vehicle_id) {
        if (seenVehicles.has(row.vehicle_id)) {
          ctx.addIssue({
            code: "custom",
            path: ["vehicles", index, "vehicle_id"],
            message: "Kendaraan tidak boleh dipilih dua kali",
          });
        } else {
          seenVehicles.add(row.vehicle_id);
        }
      }

      if (row.driver_id && row.kondektur_id && row.driver_id === row.kondektur_id) {
        ctx.addIssue({
          code: "custom",
          path: ["vehicles", index, "kondektur_id"],
          message: "Driver dan kondektur tidak boleh orang yang sama",
        });
      }

      if (row.driver_id) {
        if (seenCrews.has(row.driver_id)) {
          ctx.addIssue({
            code: "custom",
            path: ["vehicles", index, "driver_id"],
            message: "Driver ini sudah ditugaskan pada armada lain",
          });
        } else {
          seenCrews.add(row.driver_id);
        }
      }

      if (row.kondektur_id) {
        if (seenCrews.has(row.kondektur_id)) {
          ctx.addIssue({
            code: "custom",
            path: ["vehicles", index, "kondektur_id"],
            message: "Kondektur ini sudah ditugaskan pada armada lain",
          });
        } else {
          seenCrews.add(row.kondektur_id);
        }
      }
    });
  });

export type BookingVehicleRowValues = z.infer<typeof bookingVehicleRowSchema>;
export type BookingFormValues = z.infer<typeof bookingSchema>;
