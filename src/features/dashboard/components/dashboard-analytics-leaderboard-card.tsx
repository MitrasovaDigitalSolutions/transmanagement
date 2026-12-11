"use client";

import { ArrowUpRight, Award, Bus, MapPin, Sparkles, UserCheck } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Scrollable } from "@/components/ui/scrollable";
import { SectionCard } from "@/components/ui/section-card";
import { formatCompactRupiah } from "@/features/dashboard/utils/analytics-helpers";
import { cn } from "@/lib/utils";
import type {
  AnalyticsDestinationRow,
  AnalyticsFacilityRow,
  AnalyticsMarketingRow,
  AnalyticsVehicleRow,
} from "@/types/analytics.types";

interface DashboardAnalyticsLeaderboardCardProps {
  vehicles: AnalyticsVehicleRow[];
  marketing: AnalyticsMarketingRow[];
  destinations: AnalyticsDestinationRow[];
  facilities: AnalyticsFacilityRow[];
}

type LeaderboardTab = "vehicles" | "marketing" | "destinations" | "facilities";

const TABS: readonly { key: LeaderboardTab; label: string; icon: typeof Bus }[] = [
  { key: "vehicles", label: "Armada", icon: Bus },
  { key: "marketing", label: "Marketing", icon: UserCheck },
  { key: "destinations", label: "Tujuan", icon: MapPin },
  { key: "facilities", label: "Fasilitas", icon: Sparkles },
];

function renderEmptyBox(text: string): React.JSX.Element {
  return (
    <div className="rounded-xl border border-dashed border-border bg-muted/30 px-4 py-6 text-center text-xs text-muted-foreground">
      {text}
    </div>
  );
}

function renderVehiclesTab(vehicles: AnalyticsVehicleRow[]): React.JSX.Element {
  if (vehicles.length === 0) return renderEmptyBox("Belum ada data armada aktif.");
  const sorted = [...vehicles].sort(
    (a, b) => b.utilization_pct - a.utilization_pct || b.gross_booking_value - a.gross_booking_value
  );

  return (
    <div className="space-y-1.5">
      {sorted.map((v) => {
        const pct = Math.max(0, Math.min(100, v.utilization_pct));
        return (
          <div
            key={v.id}
            className="flex items-center justify-between gap-2.5 rounded-xl border border-border/70 bg-muted/25 px-2.5 py-2 text-xs"
          >
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <p className="truncate font-bold text-foreground">{v.name}</p>
                <span className="shrink-0 text-[11px] font-extrabold text-primary tabular-nums">
                  {pct.toFixed(1).replace(/\.0$/, "")}%
                </span>
              </div>
              <div className="mt-1 flex items-center gap-2">
                <div className="h-1 flex-1 overflow-hidden rounded-full bg-muted">
                  <div
                    className="h-full rounded-full bg-primary transition-all"
                    style={{ width: `${Math.max(pct, 2)}%` }}
                  />
                </div>
                <span className="shrink-0 text-[10px] text-muted-foreground tabular-nums">
                  {v.booked_days}h · {formatCompactRupiah(v.gross_booking_value)}
                </span>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

function renderMarketingTab(marketing: AnalyticsMarketingRow[]): React.JSX.Element {
  if (marketing.length === 0) return renderEmptyBox("Belum ada data marketing.");
  const sorted = [...marketing].sort((a, b) => b.revenue - a.revenue || b.bookings - a.bookings);

  return (
    <div className="space-y-1.5">
      {sorted.map((m) => (
        <div
          key={m.id}
          className="flex items-center justify-between gap-2 rounded-xl border border-border/70 bg-muted/25 px-2.5 py-2 text-xs"
        >
          <div className="min-w-0">
            <p className="truncate font-bold text-foreground">
              {m.name ?? `Marketing #${m.id}`}
            </p>
            <p className="text-[10px] text-muted-foreground tabular-nums">
              {m.bookings - m.cancelled} trip
              {m.cancelled > 0 ? ` · ${m.cancelled} batal` : ""} · rata-rata{" "}
              {formatCompactRupiah(m.avg_booking_value)}
            </p>
          </div>
          <div className="shrink-0 text-right tabular-nums">
            <p className="font-extrabold text-emerald-700 dark:text-emerald-300">
              {formatCompactRupiah(m.revenue)}
            </p>
            {m.outstanding > 0 ? (
              <p className="text-[10px] text-amber-700 dark:text-amber-300">
                Sisa {formatCompactRupiah(m.outstanding)}
              </p>
            ) : null}
          </div>
        </div>
      ))}
    </div>
  );
}

function renderDestinationsTab(
  destinations: AnalyticsDestinationRow[]
): React.JSX.Element {
  if (destinations.length === 0) return renderEmptyBox("Belum ada data tujuan perjalanan.");
  const sorted = [...destinations].sort(
    (a, b) => b.bookings - a.bookings || b.revenue - a.revenue
  );

  return (
    <div className="space-y-1.5">
      {sorted.map((d) => (
        <div
          key={d.destination}
          className="flex items-center justify-between gap-2 rounded-xl border border-border/70 bg-muted/25 px-2.5 py-2 text-xs"
        >
          <div className="min-w-0">
            <p className="truncate font-bold text-foreground">{d.destination}</p>
            <p className="text-[10px] text-muted-foreground tabular-nums">
              Gross {formatCompactRupiah(d.gross_booking_value)}
            </p>
          </div>
          <div className="shrink-0 text-right tabular-nums">
            <p className="font-extrabold text-primary">{d.bookings} trip</p>
            <p className="text-[10px] font-semibold text-emerald-700 dark:text-emerald-300">
              {formatCompactRupiah(d.revenue)}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
}

function renderFacilitiesTab(facilities: AnalyticsFacilityRow[]): React.JSX.Element {
  if (facilities.length === 0) return renderEmptyBox("Belum ada fasilitas tambahan dipilih.");
  const sorted = [...facilities].sort((a, b) => b.bookings - a.bookings);

  return (
    <div className="flex flex-wrap gap-1.5">
      {sorted.map((f) => (
        <span
          key={f.id}
          className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-muted/35 px-2.5 py-1 text-xs font-semibold text-foreground"
        >
          <Sparkles className="size-3 text-primary" />
          <span>{f.name}</span>
          <span className="rounded-full bg-primary/12 px-1.5 py-0.5 text-[10px] font-bold text-primary tabular-nums">
            {f.bookings}
          </span>
        </span>
      ))}
    </div>
  );
}

export function DashboardAnalyticsLeaderboardCard({
  vehicles,
  marketing,
  destinations,
  facilities,
}: DashboardAnalyticsLeaderboardCardProps): React.JSX.Element {
  const [tab, setTab] = useState<LeaderboardTab>("vehicles");

  return (
    <SectionCard
      title="Performa Unit & Rute"
      icon={Award}
      action={
        <Link
          href="/reports"
          className="inline-flex h-7 shrink-0 items-center gap-1 rounded-lg border border-border bg-card px-2 text-[10px] font-semibold text-primary transition-colors hover:bg-primary/5"
        >
          <span>Laporan</span>
          <ArrowUpRight className="size-3" />
        </Link>
      }
      className="p-3.5 sm:p-4 md:col-span-7"
    >
      <div className="grid grid-cols-4 gap-1 rounded-xl border border-border bg-muted/60 p-1">
        {TABS.map((item) => {
          const Icon = item.icon;
          const active = tab === item.key;
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => { setTab(item.key); }}
              className={cn(
                "flex h-7 items-center justify-center gap-1 rounded-lg px-1.5 text-[11px] font-semibold whitespace-nowrap transition-colors",
                active
                  ? "bg-card text-foreground shadow-2xs"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <Icon className="size-3 shrink-0" />
              <span className="truncate">{item.label}</span>
            </button>
          );
        })}
      </div>

      <Scrollable className="max-h-[144px]">
        {tab === "vehicles" ? renderVehiclesTab(vehicles) : null}
        {tab === "marketing" ? renderMarketingTab(marketing) : null}
        {tab === "destinations" ? renderDestinationsTab(destinations) : null}
        {tab === "facilities" ? renderFacilitiesTab(facilities) : null}
      </Scrollable>
    </SectionCard>
  );
}
