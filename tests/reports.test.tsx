import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen } from "@testing-library/react";
import { beforeAll, describe, expect, it, vi } from "vitest";
import type { MarketingReport, VehicleReport } from "@/types/reports.types";

const sampleVehicleReport: VehicleReport = {
  period: { from: "2026-12-01", to: "2026-12-31", date_basis: "start_date" },
  totals: {
    vehicles: 2,
    bookings: 5,
    cancelled: 1,
    gross_booking_value: 25_000_000,
    dp_amount: 10_000_000,
    settlement_amount: 5_000_000,
    paid_amount: 15_000_000,
    outstanding: 10_000_000,
  },
  rows: [
    {
      vehicle: {
        id: 1,
        code: "BUS-01",
        name: "Sadewa JB3",
        plate_number: "AD 1001 AA",
        vehicle_type: { id: 10, name: "Big Bus" },
        seat_capacity: 50,
      },
      bookings: 3,
      cancelled: 0,
      booked_days: 6,
      utilization_pct: 64.5,
      gross_booking_value: 15_000_000,
      dp_amount: 5_000_000,
      settlement_amount: 5_000_000,
      paid_amount: 10_000_000,
      outstanding: 5_000_000,
      driver_days: 6,
      kondektur_days: 6,
      bookings_detail: [
        {
          id: 99,
          booking_code: "BK-202612-001",
          customer_name: "Andi Pratama",
          customer_phone: "081234567890",
          marketing: { id: 1, name: "Mita" },
          start_date: "2026-12-10",
          end_date: "2026-12-12",
          destination: "Malang",
          pickup_point: "Solo",
          status: "confirmed",
          price: 15_000_000,
          dp_amount: 5_000_000,
          settlement_amount: 5_000_000,
          paid_amount: 10_000_000,
          remaining_amount: 5_000_000,
          schedule_dates: ["2026-12-10", "2026-12-11", "2026-12-12"],
        },
      ],
    },
    {
      vehicle: {
        id: 2,
        code: "BUS-02",
        name: "Werkudoro SHD",
        plate_number: "AD 2002 BB",
        vehicle_type: { id: 10, name: "Big Bus" },
        seat_capacity: 50,
      },
      bookings: 2,
      cancelled: 1,
      booked_days: 3,
      utilization_pct: 32.0,
      gross_booking_value: 10_000_000,
      dp_amount: 5_000_000,
      settlement_amount: 0,
      paid_amount: 5_000_000,
      outstanding: 5_000_000,
      driver_days: 3,
      kondektur_days: 3,
      bookings_detail: [],
    },
  ],
};

const sampleMarketingReport: MarketingReport = {
  period: { from: "2026-12-01", to: "2026-12-31", date_basis: "start_date" },
  totals: {
    bookings: 4,
    cancelled: 0,
    gross_booking_value: 20_000_000,
    dp_amount: 8_000_000,
    settlement_amount: 12_000_000,
    paid_amount: 20_000_000,
    outstanding: 0,
    passengers: 120,
  },
  rows: [
    {
      marketing: { id: 1, name: "Mita" },
      bookings: 4,
      cancelled: 0,
      gross_booking_value: 20_000_000,
      dp_amount: 8_000_000,
      settlement_amount: 12_000_000,
      paid_amount: 20_000_000,
      outstanding: 0,
      average_booking_value: 5_000_000,
      passengers: 120,
      unique_customers: 3,
      bookings_detail: [],
    },
  ],
};

vi.mock("@/features/reports/actions/reports.actions", () => ({
  fetchVehicleReportAction: vi.fn(() =>
    Promise.resolve({
      success: true as const,
      data: sampleVehicleReport,
      message: "ok",
    })
  ),
  fetchMarketingReportAction: vi.fn(() =>
    Promise.resolve({
      success: true as const,
      data: sampleMarketingReport,
      message: "ok",
    })
  ),
}));

import { ReportsClient } from "@/features/reports/components/reports-client";
import {
  buildMarketingReportCsv,
  buildVehicleReportCsv,
  computeCollectionPct,
  formatReportDateRange,
} from "@/features/reports/utils/report-format";

beforeAll(() => {
  if (typeof globalThis.ResizeObserver === "undefined") {
    globalThis.ResizeObserver = class ResizeObserver {
      observe(): void {
        /* noop */
      }
      unobserve(): void {
        /* noop */
      }
      disconnect(): void {
        /* noop */
      }
    };
  }
  if (typeof window.matchMedia !== "function") {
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

describe("reports formatting helpers & ReportsClient UI", () => {
  it("formats Indonesian date ranges, collection ratios, and RFC-4180 CSV exports", () => {
    expect(formatReportDateRange("2026-12-01", "2026-12-31")).toBe(
      "1 Des – 31 Des 2026"
    );
    expect(formatReportDateRange("2026-12-10", "2026-12-10")).toBe(
      "10 Desember 2026"
    );
    expect(computeCollectionPct(15_000_000, 25_000_000)).toBe(60);
    expect(computeCollectionPct(500, 0)).toBe(0);

    const vehicleCsv = buildVehicleReportCsv(sampleVehicleReport);
    expect(vehicleCsv).toContain("Armada,Kode,No. Polisi,Tipe");
    expect(vehicleCsv).toContain("Sadewa JB3,BUS-01,AD 1001 AA,Big Bus");

    const marketingCsv = buildMarketingReportCsv(sampleMarketingReport);
    expect(marketingCsv).toContain("Marketing,Booking,Dibatalkan");
    expect(marketingCsv).toContain("Mita,4,0,3,120");
  });

  it("loads vehicle & marketing reports, deduplicates type options, and opens detail drawer", async () => {
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });

    render(
      <QueryClientProvider client={queryClient}>
        <ReportsClient initialFrom="2026-12-01" initialTo="2026-12-31" />
      </QueryClientProvider>
    );

    expect(screen.getByText("Laporan Operasional")).toBeInTheDocument();
    expect(await screen.findAllByText("Sadewa JB3")).not.toHaveLength(0);
    expect(screen.getByText("Rp 25 Jt")).toBeInTheDocument();
    expect(screen.getByText("60% tertagih")).toBeInTheDocument();

    // Check deduplicated vehicle type dropdown
    const typeButton = screen.getByRole("button", { name: /Semua tipe/i });
    fireEvent.click(typeButton);
    expect(screen.getAllByRole("option", { name: /Big Bus/i })).toHaveLength(1);
    fireEvent.click(typeButton);

    // Click mobile/desktop item to open detail sheet
    fireEvent.click(screen.getAllByText("Sadewa JB3")[0]);
    expect(await screen.findByText("Ringkasan Pembayaran")).toBeInTheDocument();
    expect(screen.getByText("BK-202612-001")).toBeInTheDocument();

    // Close detail sheet before switching to Marketing tab
    fireEvent.click(screen.getByRole("button", { name: /Tutup/i }));

    // Switch to Marketing tab
    fireEvent.click(screen.getByRole("button", { name: "Marketing" }));
    expect(await screen.findAllByText("Mita")).not.toHaveLength(0);
    expect(screen.getAllByText("Rp 20 Jt").length).toBeGreaterThan(0);
  });
});
