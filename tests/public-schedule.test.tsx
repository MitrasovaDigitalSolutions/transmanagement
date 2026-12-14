import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen } from "@testing-library/react";
import { beforeAll, describe, expect, it, vi } from "vitest";
import { PublicAvailableVehicleCard } from "@/features/public-schedules/components/public-available-vehicle-card";
import { PublicFleetCatalog } from "@/features/public-schedules/components/public-fleet-catalog";
import { PublicScheduleClient } from "@/features/public-schedules/components/public-schedule-client";
import { PublicUnavailableVehicleCard } from "@/features/public-schedules/components/public-unavailable-vehicle-card";
import {
  computeRangeAvailability,
  getUpcomingWeekendRange,
  groupBusySchedulesByDate,
} from "@/features/public-schedules/utils/public-schedule-helpers";
import {
  buildPublicQueryString,
  parsePublicPageParams,
  resolvePublicFetchWindow,
} from "@/features/public-schedules/utils/public-schedule-url";
import {
  buildPublicWhatsAppMessage,
  buildPublicWhatsAppUrl,
  normalizeWhatsAppNumber,
} from "@/features/public-schedules/utils/public-whatsapp";
import type {
  PublicScheduleItem,
  PublicVehicle,
  ScheduleStatus,
} from "@/types/domain.types";

beforeAll(() => {
  if (typeof globalThis.ResizeObserver === "undefined") {
    globalThis.ResizeObserver = class ResizeObserver {
      observe(): void {
        /* noop for jsdom */
      }
      unobserve(): void {
        /* noop for jsdom */
      }
      disconnect(): void {
        /* noop for jsdom */
      }
    };
  }
  if (typeof window !== "undefined" && typeof window.matchMedia !== "function") {
    Object.defineProperty(window, "matchMedia", {
      writable: true,
      value: vi.fn().mockImplementation((query: string) => ({
        matches: false,
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })),
  });
  }
  if (typeof Element !== "undefined" && typeof Element.prototype.getAnimations !== "function") {
    Element.prototype.getAnimations = (): Animation[] => [];
  }
});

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
      vehicle: "2",
    });
    expect(rangeState.from).toBe("2026-12-01");
    expect(rangeState.to).toBe("2026-12-03");
    expect(rangeState.vehicleId).toBe("2");

    const invalidEndState = parsePublicPageParams({
      from: "2026-12-05",
      to: "2026-12-01",
    });
    expect(invalidEndState.to).toBe("2026-12-05");

    const fleetState = parsePublicPageParams({ tab: "fleet" });
    expect(fleetState.tab).toBe("fleet");
    expect(buildPublicQueryString(fleetState)).toBe("tab=fleet");
    expect(resolvePublicFetchWindow("fleet", "2026-12", null)).toBeNull();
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

  it("renders fleet catalog specs with gallery modal and availability cards cleanly", () => {
    const v1 = makeVehicle(1, "BUS-01");
    const onInspect = vi.fn();

    render(<PublicFleetCatalog vehicles={[v1]} />);
    expect(screen.getByText("1 Unit Armada")).toBeInTheDocument();
    expect(screen.getByText("Mitra BUS-01")).toBeInTheDocument();
    expect(screen.queryByText("BUS-01")).not.toBeInTheDocument();
    expect(screen.queryByText("B 7201 MSV")).not.toBeInTheDocument();
    expect(screen.getByText("47 Kursi")).toBeInTheDocument();
    expect(screen.getByText("Big Bus SHD")).toBeInTheDocument();
    expect(screen.queryByText("2024")).not.toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "Lihat Kalender" })
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "Pilih Unit" })
    ).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Galeri Foto" }));
    expect(screen.getByText("Galeri Mitra BUS-01")).toBeInTheDocument();
    expect(
      screen.getByText("Belum ada foto untuk armada ini.")
    ).toBeInTheDocument();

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

  it("preserves original availability filter when returning from Lihat Kalender", () => {
    const v1 = makeVehicle(2, "BUS-02");
    const v2 = makeVehicle(3, "BUS-03");
    const fetchSpy = vi.spyOn(globalThis, "fetch").mockImplementation(() =>
      Promise.resolve(
        new Response(
          JSON.stringify({
            success: true,
            data: [],
            meta: {
              current_page: 1,
              last_page: 1,
              per_page: 100,
              total: 0,
              show_crew: false,
              date: null,
              from: "2026-12-01",
              to: "2026-12-31",
            },
          }),
          { status: 200, headers: { "Content-Type": "application/json" } }
        )
      )
    );

    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });

    render(
      <QueryClientProvider client={queryClient}>
        <PublicScheduleClient
          initialTab="availability"
          initialFrom="2026-12-08"
          initialTo="2026-12-10"
          initialYm="2026-12"
          initialVehicleId=""
          initialVehicles={[v1, v2]}
          initialSchedules={{
            data: [],
            meta: {
              current_page: 1,
              last_page: 1,
              per_page: 100,
              total: 0,
              show_crew: false,
              date: null,
              from: "2026-12-08",
              to: "2026-12-10",
            },
          }}
          isEmbed
        />
      </QueryClientProvider>
    );

    expect(screen.getByText("Mitra BUS-02")).toBeInTheDocument();
    expect(screen.getByText("Mitra BUS-03")).toBeInTheDocument();

    const inspectButtons = screen.getAllByRole("button", {
      name: "Lihat Kalender",
    });
    fireEvent.click(inspectButtons[1]);

    expect(
      screen.getByText("Mitra BUS-03 (47 kursi)")
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Cek Ketersediaan/i }));
    expect(screen.getByText("Mitra BUS-02")).toBeInTheDocument();
    expect(screen.getByText("Mitra BUS-03")).toBeInTheDocument();

    fetchSpy.mockRestore();
  }, 15_000);

  it("keeps fixed thumbnail bounds when vehicle thumbnail fails to load", () => {
    const brokenThumbVehicle: PublicVehicle = {
      ...makeVehicle(9, "BUS-09"),
      thumbnail_url: "/storage/vehicles/missing-thumb.jpg",
    };

    render(
      <PublicAvailableVehicleCard
        vehicle={brokenThumbVehicle}
        totalDays={1}
        onInspectCalendar={vi.fn()}
      />
    );

    const img = screen.getByAltText("Mitra BUS-09");
    const wrapper = img.closest(".size-14");
    expect(wrapper).not.toBeNull();
    expect(wrapper).toHaveClass("shrink-0");

    fireEvent.error(img);
    expect(screen.queryByAltText("Mitra BUS-09")).not.toBeInTheDocument();
    expect(screen.getByText("Mitra BUS-09")).toBeInTheDocument();
    expect(screen.getByText("47 kursi")).toBeInTheDocument();
  });

  it("formats WhatsApp links & context-aware templates without emojis", () => {
    const v1 = makeVehicle(1, "BIMA-01");

    expect(normalizeWhatsAppNumber("0812-3456-7890")).toBe("6281234567890");
    expect(normalizeWhatsAppNumber("+62 812 3456 7890")).toBe("6281234567890");
    expect(normalizeWhatsAppNumber(null)).toBeNull();

    const availMsg = buildPublicWhatsAppMessage({
      source: "availability",
      companyName: "Mitra Sejati Trans",
      vehicle: v1,
      from: "2026-12-10",
      to: "2026-12-12",
      totalDays: 3,
    });
    expect(availMsg).toContain("*Mitra Sejati Trans*");
    expect(availMsg).toContain("*Mitra BIMA-01*");
    expect(availMsg).toContain("10 Des – 12 Des 2026");
    expect(availMsg).toContain("_(3 hari)_");

    const calendarMsg = buildPublicWhatsAppMessage({
      source: "calendar",
      companyName: "Mitra Sejati Trans",
      vehicle: v1,
      dateYmd: "2026-12-15",
      isBusy: false,
    });
    expect(calendarMsg).toContain("*Mitra BIMA-01*");
    expect(calendarMsg).toContain("15 Desember 2026");

    const galleryUrl = buildPublicWhatsAppUrl("08123456789", {
      source: "gallery",
      companyName: "Mitra Sejati Trans",
      vehicle: v1,
    });
    expect(galleryUrl).toContain("https://wa.me/628123456789?text=");
  });

  it("renders gallery & WA buttons across availability, calendar drawer, and fleet catalog", async () => {
    const v1 = makeVehicle(2, "BUS-02");
    const fetchSpy = vi.spyOn(globalThis, "fetch").mockImplementation(() =>
      Promise.resolve(
        new Response(
          JSON.stringify({
            success: true,
            data: [],
            meta: {
              current_page: 1,
              last_page: 1,
              per_page: 100,
              total: 0,
              show_crew: false,
              date: null,
              from: "2026-12-01",
              to: "2026-12-31",
            },
          }),
          { status: 200, headers: { "Content-Type": "application/json" } }
        )
      )
    );

    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });

    render(
      <QueryClientProvider client={queryClient}>
        <PublicScheduleClient
          initialTab="availability"
          initialFrom="2026-12-08"
          initialTo="2026-12-10"
          initialYm="2026-12"
          initialVehicleId=""
          initialVehicles={[v1]}
          initialSchedules={{
            data: [],
            meta: {
              current_page: 1,
              last_page: 1,
              per_page: 100,
              total: 0,
              show_crew: false,
              date: null,
              from: "2026-12-08",
              to: "2026-12-10",
            },
          }}
          companyName="Mitra Sejati Trans"
          companyPhone="081234567890"
          isEmbed
        />
      </QueryClientProvider>
    );

    expect(screen.getByRole("button", { name: "Galeri" })).toBeInTheDocument();
    const waAvailabilityLink = screen.getByRole("link", {
      name: /Pesan WA via WhatsApp/i,
    });
    expect(waAvailabilityLink).toHaveAttribute(
      "href",
      expect.stringContaining("https://wa.me/6281234567890?text=")
    );

    fireEvent.click(screen.getByRole("button", { name: /^Kalender/i }));
    const dayArmadaButton = await screen.findByRole(
      "button",
      { name: /Lihat ketersediaan Mitra BUS-02/i },
      { timeout: 5000 }
    );
    fireEvent.click(dayArmadaButton);

    expect(
      screen.getByText("Unit Tersedia pada Tanggal Ini")
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /Pesan via WA via WhatsApp/i })
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Galeri Foto/i }));
    expect(screen.getByText("Galeri Mitra BUS-02")).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /Tanya Armada via WA via WhatsApp/i })
    ).toBeInTheDocument();

    fireEvent.click(screen.getAllByRole("button", { name: /Tutup/i })[0]);
    fireEvent.click(screen.getByRole("button", { name: /Daftar Armada/i }));
    expect(
      screen.getByRole("link", { name: /Tanya WA via WhatsApp/i })
    ).toBeInTheDocument();

    fetchSpy.mockRestore();
  }, 15_000);
});
