"use server";

import { revalidateAppPaths, withAuthAction } from "@/lib/actions/action-runner";
import {
  type VehicleListFilters,
  vehiclesRepository,
} from "@/features/vehicles/repositories/vehicles.repository";
import {
  vehicleSchema,
  type VehicleFormInputValues,
} from "@/features/vehicles/schemas/vehicle.schemas";
import type { Vehicle } from "@/types/domain.types";
import type { ActionResult, PaginatedResult } from "@/types/http.types";
import { formatPlateNumber } from "@/utils/format";

export async function fetchVehiclesPageAction(
  filters: VehicleListFilters
): Promise<ActionResult<PaginatedResult<Vehicle>>> {
  return withAuthAction("vehicles.view", async ({ accessToken }) => ({
    success: true,
    data: await vehiclesRepository.list(filters, accessToken),
  }));
}

export async function saveVehicleAction(
  id: number | null,
  rawValues: VehicleFormInputValues
): Promise<ActionResult<Vehicle>> {
  const parsed = vehicleSchema.safeParse(rawValues);
  if (!parsed.success) {
    return {
      success: false,
      message: parsed.error.issues[0]?.message ?? "Data kendaraan tidak valid.",
    };
  }

  const permission = id ? "vehicles.update" : "vehicles.create";
  return withAuthAction(permission, async ({ accessToken }) => {
    const yearValue =
      typeof parsed.data.year === "number" ? parsed.data.year : null;
    const payload = {
      vehicle_type_id: Number(parsed.data.vehicle_type_id),
      code: parsed.data.code.trim(),
      name: parsed.data.name.trim(),
      plate_number: formatPlateNumber(parsed.data.plate_number),
      seat_capacity: parsed.data.seat_capacity,
      year: yearValue,
      status: parsed.data.is_active ? ("active" as const) : ("inactive" as const),
      notes: parsed.data.notes?.trim() ? parsed.data.notes.trim() : null,
    };

    const data = id
      ? await vehiclesRepository.update(id, payload, accessToken)
      : await vehiclesRepository.create(payload, accessToken);

    revalidateAppPaths(["/vehicles", `/vehicles/${data.id}`, "/schedules", "/"]);
    return {
      success: true,
      data,
      message: id
        ? "Data kendaraan berhasil diperbarui."
        : "Kendaraan baru berhasil ditambahkan.",
    };
  });
}

export async function deleteVehicleAction(id: number): Promise<ActionResult> {
  return withAuthAction("vehicles.delete", async ({ accessToken }) => {
    await vehiclesRepository.delete(id, accessToken);
    revalidateAppPaths(["/vehicles", "/schedules", "/"]);
    return {
      success: true,
      data: undefined,
      message: "Kendaraan berhasil dihapus.",
    };
  });
}
