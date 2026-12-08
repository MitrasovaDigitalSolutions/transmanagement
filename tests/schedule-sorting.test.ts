import { describe, expect, it } from "vitest";
import {
  buildQuickDateStrip,
  buildSortedDayDetailRows,
  isMissingDriverAlert,
  matchesDailySearch,
  partitionDailyItems,
  sortDailyItemsForMonitoring,
  sortSchedulesByPriority,
} from "@/features/schedules/utils/schedule-sorting";
import type {
  Crew,
  DailyScheduleItem,
  Schedule,
  ScheduleStatus,
  Vehicle,
} from "@/types/domain.types";

function makeVehicle(id: number, code: string, overrides?: Partial<Vehicle>): Vehicle {
  return {
    id,
    vehicle_type_id: 1,
    code,
    name: `Bus ${code}`,
    plate_number: `B ${1000 + id} XYZ`,
    seat_capacity: 40,
    year: 2024,
    status: "active",
    notes: null,
    thumbnail_url: null,
    vehicle_type: { id: 1, name: "Big Bus", description: null },
    created_at: "2026-01-01T00:00:00Z",
    updated_at: "2026-01-01T00:00:00Z",
    ...overrides,
  };
}

function makeCrew(id: number, name: string): Crew {
  return {
    id,
    name,
    nik: null,
    phone: "08123456789",
    sim_number: null,
    sim_type: "B1",
    sim_expires_at: null,
    address: null,
    status: "active",
    created_at: "2026-01-01T00:00:00Z",
    updated_at: "2026-01-01T00:00:00Z",
  };
}

function makeSchedule(
  id: number,
  vehicleId: number,
  status: ScheduleStatus,
  overrides?: Partial<Schedule>
): Schedule {
  return {
    id,
    vehicle_id: vehicleId,
    schedule_date: "2026-11-30",
    status,
    departure_time: null,
    destination: null,
    driver_id: null,
    kondektur_id: null,
    notes: null,
    created_at: "2026-01-01T00:00:00Z",
    updated_at: "2026-01-01T00:00:00Z",
    ...overrides,
  };
}

describe("schedule-sorting utilities", () => {
  it("sorts daily items with in_use by earliest time first, then maintenance, off, and ready last", () => {
    const v1 = makeVehicle(1, "BUS-01");
    const v2 = makeVehicle(2, "BUS-02");
    const v3 = makeVehicle(3, "BUS-03");
    const v4 = makeVehicle(4, "BUS-04");
    const v5 = makeVehicle(5, "BUS-05");
    const v6 = makeVehicle(6, "BUS-06");
    const v7 = makeVehicle(7, "BUS-10");

    const items: DailyScheduleItem[] = [
      { vehicle: v7, schedule: null, status: "ready", is_recorded: false },
      {
        vehicle: v1,
        schedule: makeSchedule(1, 1, "ready"),
        status: "ready",
        is_recorded: true,
      },
      {
        vehicle: v2,
        schedule: makeSchedule(2, 2, "off"),
        status: "off",
        is_recorded: true,
      },
      {
        vehicle: v3,
        schedule: makeSchedule(3, 3, "in_use", { departure_time: "09:30:00" }),
        status: "in_use",
        is_recorded: true,
      },
      {
        vehicle: v4,
        schedule: makeSchedule(4, 4, "maintenance"),
        status: "maintenance",
        is_recorded: true,
      },
      {
        vehicle: v5,
        schedule: makeSchedule(5, 5, "in_use", { departure_time: null }),
        status: "in_use",
        is_recorded: true,
      },
      {
        vehicle: v6,
        schedule: makeSchedule(6, 6, "in_use", { departure_time: "06:15:00" }),
        status: "in_use",
        is_recorded: true,
      },
    ];

    const sorted = sortDailyItemsForMonitoring(items);
    expect(sorted.map((i) => i.vehicle.code)).toEqual([
      "BUS-06", // in_use 06:15
      "BUS-03", // in_use 09:30
      "BUS-05", // in_use untimed
      "BUS-04", // maintenance
      "BUS-02", // off
      "BUS-01", // ready (recorded)
      "BUS-10", // ready (unrecorded)
    ]);

    const partitioned = partitionDailyItems(items);
    expect(partitioned.active.map((i) => i.vehicle.code)).toEqual([
      "BUS-06",
      "BUS-03",
      "BUS-05",
      "BUS-04",
      "BUS-02",
    ]);
    expect(partitioned.ready.map((i) => i.vehicle.code)).toEqual([
      "BUS-01",
      "BUS-10",
    ]);
  });

  it("matches daily search across vehicle, destination, crew, and notes", () => {
    const item: DailyScheduleItem = {
      vehicle: makeVehicle(1, "BUS-08", {
        plate_number: "B 7788 KLM",
        name: "Jetbus 5 SHD",
        vehicle_type: { id: 2, name: "Sleeper", description: null },
      }),
      schedule: makeSchedule(10, 1, "in_use", {
        destination: "Yogyakarta",
        driver: makeCrew(1, "Pak Budi"),
        kondektur: makeCrew(2, "Mas Andi"),
        notes: "Jemput rombongan VIP",
      }),
      status: "in_use",
      is_recorded: true,
    };

    expect(matchesDailySearch(item, "")).toBe(true);
    expect(matchesDailySearch(item, "bus-08")).toBe(true);
    expect(matchesDailySearch(item, "7788")).toBe(true);
    expect(matchesDailySearch(item, "sleeper")).toBe(true);
    expect(matchesDailySearch(item, "yogya")).toBe(true);
    expect(matchesDailySearch(item, "budi")).toBe(true);
    expect(matchesDailySearch(item, "andi")).toBe(true);
    expect(matchesDailySearch(item, "vip")).toBe(true);
    expect(matchesDailySearch(item, "surabaya")).toBe(false);
  });

  it("sorts calendar schedules and builds partitioned day detail rows", () => {
    const v1 = makeVehicle(1, "BUS-01");
    const v2 = makeVehicle(2, "BUS-02");
    const v3 = makeVehicle(3, "BUS-03");
    const v4 = makeVehicle(4, "BUS-04");

    const s1 = makeSchedule(11, 2, "maintenance", { vehicle: v2 });
    const s2 = makeSchedule(12, 3, "in_use", {
      vehicle: v3,
      departure_time: "07:00:00",
    });
    const s3 = makeSchedule(13, 1, "ready", { vehicle: v1 });

    const prioritized = sortSchedulesByPriority([s1, s3, s2]);
    expect(prioritized.map((s) => s.id)).toEqual([12, 11, 13]);

    const summary = buildSortedDayDetailRows([v1, v2, v3, v4], [s1, s2, s3]);
    expect(summary.active.map((r) => r.vehicle.code)).toEqual([
      "BUS-03",
      "BUS-02",
    ]);
    expect(summary.ready.map((r) => r.vehicle.code)).toEqual([
      "BUS-01", // recorded ready first
      "BUS-04",
    ]);
    expect(summary.counts).toEqual({
      all: 4,
      inUse: 1,
      unavailable: 1,
      ready: 2,
    });
  });

  it("flags missing driver when status is booked or in_use without driver", () => {
    expect(isMissingDriverAlert("booked", makeSchedule(1, 1, "booked"))).toBe(
      true
    );
    expect(isMissingDriverAlert("in_use", makeSchedule(1, 1, "in_use"))).toBe(
      true
    );
    expect(
      isMissingDriverAlert(
        "in_use",
        makeSchedule(1, 1, "in_use", { driver_id: 5 })
      )
    ).toBe(false);
    expect(
      isMissingDriverAlert("maintenance", makeSchedule(2, 1, "maintenance"))
    ).toBe(false);
    expect(isMissingDriverAlert("ready", null)).toBe(false);
  });

  it("builds 7-day quick date strip anchored to today window and re-centered outside", () => {
    const stripInWindow = buildQuickDateStrip("2026-12-01", "2026-11-30");
    expect(stripInWindow).toHaveLength(7);
    expect(stripInWindow[0]).toMatchObject({
      ymd: "2026-11-29",
      relativeLabel: "Kemarin",
    });
    expect(stripInWindow[1]).toMatchObject({
      ymd: "2026-11-30",
      relativeLabel: "Hari Ini",
      isToday: true,
    });
    expect(stripInWindow[2]).toMatchObject({
      ymd: "2026-12-01",
      relativeLabel: "Besok",
      isSelected: true,
    });

    const stripOutside = buildQuickDateStrip("2026-12-20", "2026-11-30");
    expect(stripOutside).toHaveLength(7);
    expect(stripOutside[0]?.ymd).toBe("2026-12-18");
    expect(stripOutside[2]?.ymd).toBe("2026-12-20");
    expect(stripOutside[2]?.isSelected).toBe(true);
  });
});
