"use server";

import { revalidateTag } from "next/cache";
import {
  type BookingListFilters,
  bookingsRepository,
} from "@/features/schedules/repositories/bookings.repository";
import {
  bookingSchema,
  type BookingFormValues,
} from "@/features/schedules/schemas/booking.schemas";
import { buildBookingMutationPayload } from "@/features/schedules/utils/booking-helpers";
import { revalidateAppPaths, withAuthAction } from "@/lib/actions/action-runner";
import { serverApi } from "@/lib/http/server-api";
import type { Booking, Crew } from "@/types/domain.types";
import type { ActionResult, PaginatedResult } from "@/types/http.types";

const REVALIDATE_PATHS = [
  "/bookings",
  "/schedules",
  "/schedules/daily",
  "/",
  "/jadwal",
  "/embed/jadwal",
];

export async function fetchBookingsPageAction(
  filters: BookingListFilters
): Promise<ActionResult<PaginatedResult<Booking>>> {
  return withAuthAction("bookings.view", async ({ accessToken }) => ({
    success: true,
    data: await bookingsRepository.list(filters, accessToken),
  }));
}

export async function fetchConfirmedBookingsAction(
  vehicleId?: number | null
): Promise<ActionResult<Booking[]>> {
  return withAuthAction("bookings.view", async ({ accessToken }) => {
    const data = await bookingsRepository.listAllConfirmed(
      accessToken,
      vehicleId
    );
    return { success: true, data };
  });
}

export async function fetchBookingDetailAction(
  id: number
): Promise<ActionResult<Booking>> {
  return withAuthAction("bookings.view", async ({ accessToken }) => {
    const data = await bookingsRepository.getById(id, accessToken);
    return { success: true, data };
  });
}

export async function createBookingAction(
  rawValues: BookingFormValues
): Promise<ActionResult<Booking>> {
  const parsed = bookingSchema.safeParse(rawValues);
  if (!parsed.success) {
    return {
      success: false,
      message: parsed.error.issues[0]?.message ?? "Data booking tidak valid.",
    };
  }

  return withAuthAction("bookings.create", async ({ accessToken }) => {
    const payload = buildBookingMutationPayload(parsed.data);
    const data = await bookingsRepository.create(payload, accessToken);
    revalidateTag("public-schedules", { expire: 0 });
    revalidateAppPaths(REVALIDATE_PATHS);
    return {
      success: true,
      data,
      message: "Booking berhasil disimpan.",
    };
  });
}

export async function updateBookingAction(
  id: number,
  rawValues: BookingFormValues
): Promise<ActionResult<Booking>> {
  const parsed = bookingSchema.safeParse(rawValues);
  if (!parsed.success) {
    return {
      success: false,
      message: parsed.error.issues[0]?.message ?? "Data booking tidak valid.",
    };
  }

  return withAuthAction("bookings.update", async ({ accessToken }) => {
    const payload = buildBookingMutationPayload(parsed.data);
    const data = await bookingsRepository.update(id, payload, accessToken);
    revalidateTag("public-schedules", { expire: 0 });
    revalidateAppPaths(REVALIDATE_PATHS);
    return {
      success: true,
      data,
      message: "Booking berhasil diperbarui.",
    };
  });
}

export async function cancelBookingAction(id: number): Promise<ActionResult> {
  return withAuthAction("bookings.delete", async ({ accessToken }) => {
    await bookingsRepository.cancel(id, accessToken);
    revalidateTag("public-schedules", { expire: 0 });
    revalidateAppPaths(REVALIDATE_PATHS);
    return {
      success: true,
      data: undefined,
      message: "Booking berhasil dibatalkan.",
    };
  });
}

export async function settleBookingAction(
  id: number
): Promise<ActionResult<Booking>> {
  return withAuthAction("bookings.update", async ({ accessToken }) => {
    const data = await bookingsRepository.settle(id, accessToken);
    revalidateAppPaths(REVALIDATE_PATHS);
    return {
      success: true,
      data,
      message: "Booking berhasil dilunasi.",
    };
  });
}

export async function bulkSettleBookingsAction(
  bookingIds: number[]
): Promise<ActionResult<{ settled: number; alreadyPaid: number; total: number }>> {
  if (bookingIds.length === 0) {
    return {
      success: false,
      message: "Pilih minimal 1 booking untuk dilunasi.",
    };
  }

  return withAuthAction("bookings.update", async ({ accessToken }) => {
    const res = await bookingsRepository.bulkSettle(bookingIds, accessToken);
    revalidateAppPaths(REVALIDATE_PATHS);
    const { settled, already_paid: alreadyPaid, total } = res.meta;
    let message = `${settled} booking berhasil dilunasi.`;
    if (settled === 0 && alreadyPaid > 0) {
      message = "Semua booking yang dipilih sudah lunas.";
    } else if (alreadyPaid > 0) {
      message = `${settled} booking dilunasi, ${alreadyPaid} sudah lunas.`;
    }
    return {
      success: true,
      data: { settled, alreadyPaid, total },
      message,
    };
  });
}

export async function quickCreateCrewAction(
  rawName: string
): Promise<ActionResult<Crew>> {
  const name = rawName.trim();
  if (!name) {
    return { success: false, message: "Nama crew wajib diisi." };
  }
  if (name.length > 100) {
    return { success: false, message: "Nama crew maksimal 100 karakter." };
  }

  return withAuthAction("crews.create", async ({ accessToken }) => {
    const data = await serverApi.post<Crew>(
      "/crews",
      { name, status: "active" },
      { token: accessToken }
    );
    revalidateAppPaths(["/crews", ...REVALIDATE_PATHS]);
    return {
      success: true,
      data,
      message: `Crew "${data.name}" berhasil ditambahkan.`,
    };
  });
}
