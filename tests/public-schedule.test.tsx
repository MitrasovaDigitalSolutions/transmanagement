import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { PublicAvailableVehicleCard } from "@/features/public-schedules/components/public-available-vehicle-card";
import { PublicFleetPreview } from "@/features/public-schedules/components/public-fleet-preview";
import { PublicUnavailableVehicleCard } from "@/features/public-schedules/components/public-unavailable-vehicle-card";
import {
  computeRangeAvailability,
  getUpcomingWeekendRange,
  groupBusySchedulesByDate,
} from "@/features/public-schedules/utils/public-schedule-helpers";
import { parsePublicPageParams } from "@/features/public-schedules/utils/public-schedule-url";
import type {
  PublicScheduleItem,
  PublicVehicle,
  ScheduleStatus,
} from "@/types/domain.types";

function makeVehicle(id: number, code: string): PublicVehicle {
  return {
    id,
    code,
    name: `Mitra ${code}`,
    plate_number: `B 720${id} MSV`,
    seat_capacity: 47,
    year: 2024,
    vehicle_type: { id: 1, name: "Big Bus SHD" },
    thumbnail_url: null,
  };
}

function makeSchedule(
  id: number,
  vehicle: PublicVehicle,
  status: ScheduleStatus,
  date = "2026-12-01",
  overrides?: Partial<PublicScheduleItem>
): PublicScheduleItem {
  return {
    id,
    schedule_date: date,
    departure_time: "07:00",
    destination: "Bandung",
    status,
    vehicle,
    ...overrides,
  };
}

describe("public fleet availability & calendar helpers", () => {
  it("keeps start/end dates empty by default and parses explicit URL params", () => {
    const emptyState = parsePublicPageParams({});
    expect(emptyState.tab).toBe("availability");
    expect(emptyState.from).toBe("");
    expect(emptyState.to).toBe("");

    const rangeState = parsePublicPageParams({
      from: "2026-12-01",
      to: "2026-12-03",
      type: "2",
    });
    expect(rangeState.from).toBe("2026-12-01");
    expect(rangeState.to).toBe("2026-12-03");
    expect(rangeState.typeId).toBe("2");

    const invalidEndState = parsePublicPageParams({
      from: "2026-12-05",
      to: "2026-12-01",
    });
    expect(invalidEndState.to).toBe("2026-12-05");
  });

  it("splits available and unavailable vehicles across a date range", () => {
    const v1 = makeVehicle(1, "BUS-01");
    const v2 = makeVehicle(2, "BUS-02");
    const v3 = makeVehicle(3, "BUS-03");
    const v4 = makeVehicle(4, "BUS-04");

    const schedules: PublicScheduleItem[] = [
      makeSchedule(11, v1, "ready", "2026-12-01"),
      makeSchedule(12, v2, "in_use", "2026-12-02"),
      makeSchedule(13, v2, "in_use", "2026-12-03"),
      makeSchedule(14, v3, "maintenance", "2026-12-01"),
      makeSchedule(15, v4, "in_use", "2026-12-10"),
    ];

    const result = computeRangeAvailability(
      [v4, v2, v3, v1],
      schedules,
      "2026-12-01",
      "2026-12-03"
    );

    expect(result.totalDays).toBe(3);
    expect(result.available.map((v) => v.code)).toEqual(["BUS-01", "BUS-04"]);
    expect(result.unavailable.map((e) => e.vehicle.code)).toEqual([
      "BUS-03",
      "BUS-02",
    ]);
    expect(result.unavailable[0]?.hasBooked).toBe(false);
    expect(result.unavailable[1]?.hasBooked).toBe(true);
    expect(result.unavailable[1]?.busyDates).toEqual([
      "2026-12-02",
      "2026-12-03",
    ]);
  });

  it("groups busy schedules by date and computes upcoming weekend range", () => {
    const v1 = makeVehicle(1, "BUS-01");
    const grouped = groupBusySchedulesByDate([
      makeSchedule(1, v1, "ready", "2026-12-01"),
      makeSchedule(2, v1, "in_use", "2026-12-02", { departure_time: "09:00" }),
      makeSchedule(3, v1, "in_use", "2026-12-02", { departure_time: "06:00" }),
    ]);

    expect(Object.keys(grouped)).toEqual(["2026-12-02"]);
    expect(grouped["2026-12-02"].map((s) => s.id)).toEqual([3, 2]);

    expect(getUpcomingWeekendRange("2026-11-30")).toEqual({
      from: "2026-12-05",
      to: "2026-12-06",
    });
  });

  it("renders fleet preview and availability cards cleanly with conditional crew", () => {
    const v1 = makeVehicle(1, "BUS-01");
    const onInspect = vi.fn();

    render(
      <PublicFleetPreview
        vehicles={[v1]}
        onInspectCalendar={onInspect}
      />
    );
    expect(screen.getByText("Daftar Armada Kami")).toBeInTheDocument();
    expect(screen.getByText("Mitra BUS-01")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Lihat Kalender" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Pilih Unit" })).not.toBeInTheDocument();

    render(
      <PublicAvailableVehicleCard
        vehicle={v1}
        totalDays={2}
        onInspectCalendar={onInspect}
      />
    );
    expect(screen.getByText(/Tersedia · 2 hari/)).toBeInTheDocument();

    const sched = makeSchedule(99, v1, "in_use", "2026-12-01", {
      destination: "Pangandaran",
      driver: { id: 1, name: "Pak Budi" },
      kondektur: { id: 2, name: "Mas Andi" },
    });

    const entry = {
      vehicle: v1,
      busySchedules: [sched],
      busyDates: ["2026-12-01"],
      hasBooked: true,
      totalDays: 1,
    };

    const { rerender } = render(
      <PublicUnavailableVehicleCard
        entry={entry}
        showCrew={false}
        onInspectCalendar={onInspect}
      />
    );
    expect(screen.getByText("Pangandaran")).toBeInTheDocument();
    expect(screen.queryByText("Pak Budi")).not.toBeInTheDocument();

    rerender(
      <PublicUnavailableVehicleCard
        entry={entry}
        showCrew
        onInspectCalendar={onInspect}
      />
    );
    expect(screen.getByText("Pak Budi")).toBeInTheDocument();
    expect(screen.getByText("Mas Andi")).toBeInTheDocument();
  });
});
