import { z } from "zod";
import { daysBetween } from "@/utils/date";

export const scheduleSchema = z
  .object({
    mode: z.enum(["single", "range"]),
    vehicle_id: z.string().trim().min(1, "Kendaraan wajib dipilih."),
    schedule_date: z.string().trim().optional(),
    start_date: z.string().trim().optional(),
    end_date: z.string().trim().optional(),
    status: z.enum(["ready", "in_use", "maintenance", "off"]),
    assign_standby_crew: z.boolean(),
    departure_time: z
      .string()
      .trim()
      .refine(
        (val) => val === "" || /^([01]\d|2[0-3]):[0-5]\d$/.test(val),
        "Format jam keberangkatan harus HH:mm."
      )
      .optional(),
    destination: z
      .string()
      .trim()
      .max(150, "Tujuan maksimal 150 karakter.")
      .optional(),
    driver_id: z.string().trim().optional(),
    kondektur_id: z.string().trim().optional(),
    notes: z.string().trim().optional(),
  })
  .superRefine((data, ctx) => {
    if (data.mode === "single") {
      if (!data.schedule_date) {
        ctx.addIssue({
          code: "custom",
          path: ["schedule_date"],
          message: "Tanggal jadwal wajib diisi.",
        });
      }
    } else {
      if (!data.start_date) {
        ctx.addIssue({
          code: "custom",
          path: ["start_date"],
          message: "Tanggal mulai wajib diisi.",
        });
      }
      if (!data.end_date) {
        ctx.addIssue({
          code: "custom",
          path: ["end_date"],
          message: "Tanggal selesai wajib diisi.",
        });
      }
      if (data.start_date && data.end_date) {
        if (data.end_date < data.start_date) {
          ctx.addIssue({
            code: "custom",
            path: ["end_date"],
            message: "Tanggal selesai tidak boleh sebelum tanggal mulai.",
          });
        } else if (daysBetween(data.start_date, data.end_date) > 90) {
          ctx.addIssue({
            code: "custom",
            path: ["end_date"],
            message: "Rentang jadwal dibatasi maksimal 90 hari.",
          });
        }
      }
    }

    if (
      data.driver_id &&
      data.kondektur_id &&
      data.driver_id === data.kondektur_id
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["kondektur_id"],
        message: "Driver dan kondektur tidak boleh orang yang sama.",
      });
    }
  });

export type ScheduleFormValues = z.infer<typeof scheduleSchema>;
