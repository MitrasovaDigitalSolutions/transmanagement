import type {
  Path,
  UseFormClearErrors,
  UseFormSetError,
} from "react-hook-form";
import { z } from "zod";
import type { StepperItem } from "@/components/ui/stepper";
import {
  bookingVehicleRowSchema,
  type BookingFormValues,
} from "@/features/schedules/schemas/booking.schemas";

const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;

export const WIZARD_STEPS: readonly StepperItem[] = [
  { key: "trip", label: "Tanggal & Trip" },
  { key: "vehicles", label: "Pilih Armada" },
  { key: "customer", label: "Pemesan & Info" },
  { key: "review", label: "Review" },
];

function parseNonNegativeInt(raw: string): number {
  const digits = raw.replace(/[^\d]/g, "");
  return digits ? Number.parseInt(digits, 10) : 0;
}

const stepTripSchema = z
  .object({
    start_date: z.string().min(1, "Tanggal mulai wajib diisi"),
    end_date: z.string().min(1, "Tanggal selesai wajib diisi"),
    departure_time: z
      .string()
      .trim()
      .min(1, "Jam berangkat wajib diisi")
      .refine(
        (val) => TIME_PATTERN.test(val),
        "Format jam berangkat harus HH:mm"
      ),
    destination: z
      .string()
      .trim()
      .min(1, "Tujuan / rute wajib diisi")
      .max(150, "Tujuan maksimal 150 karakter"),
    pickup_point: z
      .string()
      .trim()
      .min(1, "Titik jemput wajib diisi")
      .max(150, "Titik jemput maksimal 150 karakter"),
    passenger_count: z
      .string()
      .trim()
      .refine(
        (val) => !val || (/^\d+$/.test(val) && Number.parseInt(val, 10) >= 1),
        "Jumlah penumpang minimal 1 orang"
      ),
  })
  .superRefine((data, ctx) => {
    if (data.end_date && data.start_date && data.end_date < data.start_date) {
      ctx.addIssue({
        code: "custom",
        path: ["end_date"],
        message: "Tanggal selesai tidak boleh sebelum tanggal mulai",
      });
    }
  });

const stepVehiclesSchema = z
  .object({
    vehicles: z
      .array(bookingVehicleRowSchema)
      .min(1, "Minimal pilih 1 kendaraan"),
  })
  .superRefine((data, ctx) => {
    const seenVehicles = new Set<string>();
    const seenCrews = new Set<string>();

    data.vehicles.forEach((row, index) => {
      if (parseNonNegativeInt(row.dp_amount) > parseNonNegativeInt(row.price)) {
        ctx.addIssue({
          code: "custom",
          path: ["vehicles", index, "dp_amount"],
          message: "DP armada tidak boleh melebihi harga armada",
        });
      }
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

const stepCustomerSchema = z.object({
  customer_name: z
    .string()
    .trim()
    .min(1, "Nama customer wajib diisi")
    .max(100, "Nama customer maksimal 100 karakter"),
  customer_phone: z.string().trim().max(30, "Nomor telepon maksimal 30 karakter"),
  customer_email: z
    .string()
    .trim()
    .max(100, "Email maksimal 100 karakter")
    .refine(
      (val) => !val || z.email().safeParse(val).success,
      "Format email tidak valid"
    ),
  marketing_id: z.string().min(1, "Marketing wajib dipilih"),
});

const TRIP_FIELDS: readonly Path<BookingFormValues>[] = [
  "start_date",
  "end_date",
  "departure_time",
  "destination",
  "pickup_point",
  "passenger_count",
];

const CUSTOMER_FIELDS: readonly Path<BookingFormValues>[] = [
  "customer_name",
  "customer_phone",
  "customer_email",
  "customer_address",
  "marketing_id",
  "notes",
];

export function validateBookingStep(
  stepIndex: number,
  values: BookingFormValues,
  setError: UseFormSetError<BookingFormValues>,
  clearErrors: UseFormClearErrors<BookingFormValues>
): boolean {
  if (stepIndex === 0) {
    clearErrors([...TRIP_FIELDS]);
    const res = stepTripSchema.safeParse(values);
    if (res.success) return true;
    for (const issue of res.error.issues) {
      if (issue.path.length > 0) {
        setError(issue.path.join(".") as Path<BookingFormValues>, {
          type: "manual",
          message: issue.message,
        });
      }
    }
    return false;
  }

  if (stepIndex === 1) {
    clearErrors(["vehicles"]);
    const res = stepVehiclesSchema.safeParse(values);
    if (res.success) return true;
    for (const issue of res.error.issues) {
      const pathKey = (issue.path.join(".") || "vehicles") as Path<BookingFormValues>;
      setError(pathKey, { type: "manual", message: issue.message });
    }
    return false;
  }

  if (stepIndex === 2) {
    clearErrors([...CUSTOMER_FIELDS]);
    const res = stepCustomerSchema.safeParse(values);
    if (res.success) return true;
    for (const issue of res.error.issues) {
      if (issue.path.length > 0) {
        setError(issue.path.join(".") as Path<BookingFormValues>, {
          type: "manual",
          message: issue.message,
        });
      }
    }
    return false;
  }

  return true;
}

export function findFirstErrorStep(
  fieldErrors?: Record<string, string[]>
): number {
  if (!fieldErrors) return 0;
  const keys = Object.keys(fieldErrors);
  if (
    keys.some((k) =>
      [
        "start_date",
        "end_date",
        "departure_time",
        "destination",
        "pickup_point",
        "passenger_count",
      ].includes(k)
    )
  ) {
    return 0;
  }
  if (keys.some((k) => k === "vehicles" || k.startsWith("vehicles."))) {
    return 1;
  }
  return 2;
}
