import { describe, expect, it } from "vitest";
import { crewSchema } from "@/features/crews/schemas/crew.schemas";
import { scheduleSchema } from "@/features/schedules/schemas/schedule.schemas";
import { buildScheduleMutationFields } from "@/features/schedules/utils/schedule-helpers";
import { vehicleSchema } from "@/features/vehicles/schemas/vehicle.schemas";

describe("domain schemas", () => {
  it("validates vehicle schema", () => {
    const ok = vehicleSchema.safeParse({
      vehicle_type_id: "1",
      code: "B-01",
      name: "Mercedes OH 1626",
      plate_number: "B 1234 XYZ",
      seat_capacity: 40,
      year: 2022,
      is_active: true,
    });
    expect(ok.success).toBe(true);

    const bad = vehicleSchema.safeParse({
      vehicle_type_id: "",
      code: "",
      name: "",
      plate_number: "",
      seat_capacity: 0,
      is_active: true,
    });
    expect(bad.success).toBe(false);
  });

  it("validates generic crew schema with optional SIM fields", () => {
    const crewWithoutSim = crewSchema.safeParse({
      name: "Budi",
      is_active: true,
    });
    expect(crewWithoutSim.success).toBe(true);

    const crewWithSim = crewSchema.safeParse({
      name: "Andi",
      sim_type: "B2",
      sim_number: "1234567890",
      sim_expires_at: "2028-01-01",
      is_active: true,
    });
    expect(crewWithSim.success).toBe(true);

    const crewInvalidNik = crewSchema.safeParse({
      name: "Andi",
      nik: "12345",
      is_active: true,
    });
    expect(crewInvalidNik.success).toBe(false);
  });

  it("validates unified schedule dates, range limit, and distinct crew", () => {
    const singleEmptyEnd = scheduleSchema.safeParse({
      vehicle_id: "1",
      start_date: "2026-12-01",
      end_date: "",
      status: "in_use",
      assign_standby_crew: false,
    });
    expect(singleEmptyEnd.success).toBe(true);

    const singleSameEnd = scheduleSchema.safeParse({
      vehicle_id: "1",
      start_date: "2026-12-01",
      end_date: "2026-12-01",
      status: "in_use",
      assign_standby_crew: false,
    });
    expect(singleSameEnd.success).toBe(true);

    const validRange = scheduleSchema.safeParse({
      vehicle_id: "1",
      start_date: "2026-12-01",
      end_date: "2026-12-05",
      status: "in_use",
      assign_standby_crew: false,
    });
    expect(validRange.success).toBe(true);

    const endBeforeStart = scheduleSchema.safeParse({
      vehicle_id: "1",
      start_date: "2026-12-05",
      end_date: "2026-12-01",
      status: "in_use",
      assign_standby_crew: false,
    });
    expect(endBeforeStart.success).toBe(false);

    const over90 = scheduleSchema.safeParse({
      vehicle_id: "1",
      start_date: "2026-01-01",
      end_date: "2026-06-01",
      status: "maintenance",
      assign_standby_crew: false,
    });
    expect(over90.success).toBe(false);

    const sameCrew = scheduleSchema.safeParse({
      vehicle_id: "1",
      start_date: "2026-12-01",
      status: "in_use",
      assign_standby_crew: false,
      driver_id: "5",
      kondektur_id: "5",
    });
    expect(sameCrew.success).toBe(false);
  });

  it("clears crew/route fields when status is maintenance or off", () => {
    const payload = buildScheduleMutationFields({
      vehicle_id: "1",
      start_date: "2026-12-01",
      end_date: "",
      status: "maintenance",
      assign_standby_crew: true,
      departure_time: "08:00",
      destination: "Bandung",
      driver_id: "2",
      kondektur_id: "3",
      notes: "Servis rem",
    });

    expect(payload).toEqual({
      status: "maintenance",
      departure_time: null,
      destination: null,
      driver_id: null,
      kondektur_id: null,
      notes: "Servis rem",
    });
  });
});
