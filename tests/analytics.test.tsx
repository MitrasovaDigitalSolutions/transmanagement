import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen } from "@testing-library/react";
import { beforeAll, describe, expect, it, vi } from "vitest";

vi.mock("@/features/dashboard/actions/analytics.actions", () => ({
  fetchAnalyticsOverviewAction: vi.fn(),
}));

import { DashboardAnalyticsSection } from "@/features/dashboard/components/dashboard-analytics-section";
import { DashboardCockpitKpiStrip } from "@/features/dashboard/components/dashboard-cockpit-kpi-strip";
import {
  buildPresetQuery,
  formatCompactRupiah,
  formatTrendBucketLabel,
} from "@/features/dashboard/utils/analytics-helpers";
import type { AnalyticsOverview } from "@/types/analytics.types";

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
});

const sampleOverview: AnalyticsOverview = {
  period: {
    from: "2026-12-01",
    to: "2026-12-31",
    granularity: "day",
    date_basis: "start_date",
  },
  kpi: {
    bookings_total: 10,
    bookings_confirmed: 9,
    bookings_cancelled: 1,
    gross_booking_value: 45_000_000,
    revenue: 22_000_000,
    outstanding: 23_000_000,
    average_booking_value: 5_000_000,
    passengers: 180,
    fleet_utilization_pct: 42.15,
  },
  trend: [
    {
      period: "2026-12-10",
      bookings: 2,
      cancelled: 0,
      gross_booking_value: 9_000_000,
      revenue: 4_000_000,
      outstanding: 5_000_000,
    },
  ],
  marketing: [
    {
      id: 1,
      name: "Mita",
      bookings: 4,
      cancelled: 0,
      gross_booking_value: 20_000_000,
      revenue: 9_000_000,
      outstanding: 11_000_000,
      avg_booking_value: 5_000_000,
    },
  ],
  vehicle_types: [
    {
      id: 1,
      name: "Big Bus",
      bookings: 6,
      gross_booking_value: 30_000_000,
      revenue: 15_000_000,
    },
  ],
  vehicles: [
    {
      id: 1,
      code: "B-01",
      name: "Sadewa JB3",
      vehicle_type: "Big Bus",
      bookings: 3,
      gross_booking_value: 15_000_000,
      booked_days: 8,
      utilization_pct: 25.81,
    },
  ],
  payments: [
    { status: "paid", count: 3, paid_amount: 15_000_000, outstanding: 0 },
    { status: "dp_paid", count: 5, paid_amount: 7_000_000, outstanding: 18_000_000 },
    { status: "unpaid", count: 1, paid_amount: 0, outstanding: 5_000_000 },
  ],
  destinations: [
    {
      destination: "Bandung",
      bookings: 3,
      gross_booking_value: 15_000_000,
      revenue: 7_000_000,
    },
  ],
  facilities: [{ id: 1, name: "Karaoke", bookings: 4 }],
};

describe("dashboard analytics helpers & UI", () => {
  it("computes preset date ranges and compact currency/bucket labels", () => {
    expect(buildPresetQuery("this_month", "2026-12-10")).toEqual({
      from: "2026-12-01",
      to: "2026-12-31",
      granularity: "day",
    });
    expect(buildPresetQuery("last_month", "2026-03-10")).toEqual({
      from: "2026-02-01",
      to: "2026-02-28",
      granularity: "day",
    });
    expect(buildPresetQuery("this_year", "2026-12-10")).toEqual({
      from: "2026-01-01",
      to: "2026-12-31",
      granularity: "month",
    });

    expect(formatCompactRupiah(22_000_000)).toBe("Rp 22 Jt");
    expect(formatCompactRupiah(1_500_000_000)).toBe("Rp 1.5 M");
    expect(formatTrendBucketLabel("2026-W50", "week")).toBe("M50");
  });

  it("renders analytics KPIs, breakdowns, and switches leaderboard tabs", () => {
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });

    render(
      <QueryClientProvider client={queryClient}>
        <DashboardAnalyticsSection
          initialAnalytics={sampleOverview}
          kpiSlot={(kpi) => (
            <DashboardCockpitKpiStrip
              readyCount={5}
              totalCount={8}
              recordedCount={3}
              todayBookingsCount={2}
              upcomingBookingsCount={4}
              unpaidCount={1}
              totalRemainingAmount={23_000_000}
              attentionCount={2}
              analyticsKpi={kpi}
              onFocusAttention={vi.fn()}
            />
          )}
        />
      </QueryClientProvider>
    );

    expect(screen.getByText("Dashboard Operasional")).toBeInTheDocument();
    expect(screen.getByText("Rp 22 Jt")).toBeInTheDocument();
    expect(screen.getByText("9 trip")).toBeInTheDocument();
    expect(screen.getByText("Big Bus")).toBeInTheDocument();
    expect(screen.getByText("Sadewa JB3")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Booking" }));
    fireEvent.click(screen.getByRole("button", { name: "Marketing" }));
    expect(screen.getByText("Mita")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Tujuan" }));
    expect(screen.getByText("Bandung")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Fasilitas" }));
    expect(screen.getByText("Karaoke")).toBeInTheDocument();
  });
});
