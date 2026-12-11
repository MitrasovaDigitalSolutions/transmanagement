"use client";

import { useQuery } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import type * as React from "react";
import { useMemo, useState } from "react";
import { ErrorState } from "@/components/feedback/error-state";
import { Skeleton } from "@/components/ui/skeleton";
import { fetchAnalyticsOverviewAction } from "@/features/dashboard/actions/analytics.actions";
import { DashboardAnalyticsBreakdownCard } from "@/features/dashboard/components/dashboard-analytics-breakdown-card";
import { DashboardAnalyticsLeaderboardCard } from "@/features/dashboard/components/dashboard-analytics-leaderboard-card";
import { DashboardAnalyticsTrendCard } from "@/features/dashboard/components/dashboard-analytics-trend-card";
import {
  ANALYTICS_PRESETS,
  type AnalyticsPresetKey,
  buildPresetQuery,
  formatAnalyticsPeriodLabel,
} from "@/features/dashboard/utils/analytics-helpers";
import { queryKeys } from "@/lib/query-keys";
import { cn } from "@/lib/utils";
import type {
  AnalyticsDateBasis,
  AnalyticsGranularity,
  AnalyticsKpi,
  AnalyticsOverview,
} from "@/types/analytics.types";

interface DashboardAnalyticsSectionProps {
  initialAnalytics: AnalyticsOverview | null;
  hasInitialError?: boolean;
  topActionSlot?: React.ReactNode;
  subtitleText?: string;
  kpiSlot?: (kpi: AnalyticsKpi | null) => React.ReactNode;
  operationsSlot?: React.ReactNode;
}

const GRANULARITIES: readonly { key: AnalyticsGranularity; label: string; title: string }[] = [
  { key: "day", label: "H", title: "Harian" },
  { key: "week", label: "M", title: "Mingguan" },
  { key: "month", label: "B", title: "Bulanan" },
];

const BASIS_OPTIONS: readonly { key: AnalyticsDateBasis; label: string }[] = [
  { key: "start_date", label: "Tgl Trip" },
  { key: "created_at", label: "Tgl Input" },
];

function renderCockpitFilterBar(params: {
  periodLabel: string;
  subtitleText?: string;
  dateBasis: AnalyticsDateBasis;
  preset: AnalyticsPresetKey;
  granularity: AnalyticsGranularity;
  isFetching: boolean;
  topActionSlot?: React.ReactNode;
  onSelectPreset: (next: AnalyticsPresetKey) => void;
  onSelectGranularity: (next: AnalyticsGranularity) => void;
  onSelectBasis: (next: AnalyticsDateBasis) => void;
}): React.JSX.Element {
  return (
    <div className="grid grid-cols-[1fr_auto] items-start gap-x-2 gap-y-2 lg:flex lg:items-center lg:justify-between lg:gap-3">
      <div className="min-w-0">
        <div className="flex items-center gap-2">
          <h1 className="truncate text-base font-extrabold tracking-tight text-foreground sm:text-xl">
            Dashboard Operasional
          </h1>
          {params.isFetching ? <Loader2 className="size-3.5 shrink-0 animate-spin text-primary" /> : null}
        </div>
        <p className="mt-0.5 flex flex-wrap items-center gap-x-1.5 text-[11px] text-muted-foreground sm:text-xs">
          {params.subtitleText ? <span>{params.subtitleText} ·</span> : null}
          <span className="font-medium text-foreground/80">{params.periodLabel}</span>
        </p>
      </div>

      {params.topActionSlot ? <div className="shrink-0 lg:order-3">{params.topActionSlot}</div> : null}

      <div className="col-span-2 flex flex-col gap-1.5 sm:flex-row sm:flex-wrap sm:items-center lg:order-2 lg:ml-auto lg:shrink-0">
        <div className="grid grid-cols-4 gap-0.5 rounded-xl border border-border bg-card p-0.5 shadow-2xs sm:flex sm:items-center">
          {ANALYTICS_PRESETS.map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => { params.onSelectPreset(item.key); }}
              className={cn(
                "truncate rounded-lg px-1.5 py-1.5 text-center text-[11px] font-semibold whitespace-nowrap transition-colors sm:px-2 sm:py-1",
                params.preset === item.key ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"
              )}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="flex items-center justify-between gap-1.5 sm:justify-start">
          <div className="grid grid-cols-2 gap-0.5 rounded-xl border border-border bg-card p-0.5 shadow-2xs sm:flex sm:items-center">
            {BASIS_OPTIONS.map((item) => (
              <button
                key={item.key}
                type="button"
                onClick={() => { params.onSelectBasis(item.key); }}
                className={cn(
                  "rounded-lg px-2 py-1 text-[11px] font-semibold whitespace-nowrap transition-colors",
                  params.dateBasis === item.key ? "bg-muted text-foreground" : "text-muted-foreground hover:text-foreground"
                )}
              >
                {item.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-0.5 rounded-xl border border-border bg-card p-0.5 shadow-2xs">
            {GRANULARITIES.map((g) => (
              <button
                key={g.key}
                type="button"
                title={g.title}
                onClick={() => { params.onSelectGranularity(g.key); }}
                className={cn(
                  "rounded-lg px-2 py-1 text-[11px] font-bold transition-colors",
                  params.granularity === g.key ? "bg-muted text-foreground" : "text-muted-foreground hover:text-foreground"
                )}
              >
                {g.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export function DashboardAnalyticsSection({
  initialAnalytics,
  hasInitialError = false,
  topActionSlot,
  subtitleText,
  kpiSlot,
  operationsSlot,
}: DashboardAnalyticsSectionProps): React.JSX.Element {
  const [preset, setPreset] = useState<AnalyticsPresetKey>("this_month");
  const [granularityOverride, setGranularityOverride] =
    useState<AnalyticsGranularity | null>(null);
  const [dateBasis, setDateBasis] = useState<AnalyticsDateBasis>("start_date");

  const presetParams = useMemo(() => buildPresetQuery(preset), [preset]);
  const effectiveGranularity =
    granularityOverride ?? presetParams.granularity ?? "day";

  const queryParams = useMemo(
    () => ({
      from: presetParams.from,
      to: presetParams.to,
      granularity: effectiveGranularity,
      date_basis: dateBasis,
    }),
    [presetParams.from, presetParams.to, effectiveGranularity, dateBasis]
  );

  const isDefaultInitial =
    preset === "this_month" &&
    granularityOverride === null &&
    dateBasis === "start_date";

  const query = useQuery({
    queryKey: queryKeys.dashboard.analytics(queryParams),
    queryFn: async () => {
      const res = await fetchAnalyticsOverviewAction(queryParams);
      if (!res.success) throw new Error(res.message);
      return res.data;
    },
    initialData:
      isDefaultInitial && initialAnalytics ? initialAnalytics : undefined,
    staleTime: 30_000,
  });

  const data = query.data;
  const periodLabel = data
    ? formatAnalyticsPeriodLabel(data.period.from, data.period.to)
    : formatAnalyticsPeriodLabel(presetParams.from ?? "", presetParams.to ?? "");

  return (
    <div className="space-y-3">
      {renderCockpitFilterBar({
        periodLabel,
        subtitleText,
        dateBasis,
        preset,
        granularity: effectiveGranularity,
        isFetching: query.isFetching,
        topActionSlot,
        onSelectPreset: (next) => {
          setPreset(next);
          setGranularityOverride(null);
        },
        onSelectGranularity: setGranularityOverride,
        onSelectBasis: setDateBasis,
      })}

      {kpiSlot ? kpiSlot(data?.kpi ?? null) : null}

      <div className="grid grid-cols-1 items-stretch gap-3 lg:grid-cols-12">
        <div className="space-y-3 lg:col-span-8">
          {query.isLoading && !data ? (
            <Skeleton className="h-[420px] w-full rounded-2xl" />
          ) : null}

          {(query.isError || (hasInitialError && !data)) && !query.isFetching ? (
            <ErrorState
              message={query.error?.message ?? "Gagal memuat data analitik booking."}
              onRetry={() => { void query.refetch(); }}
            />
          ) : null}

          {data ? (
            <>
              <DashboardAnalyticsTrendCard
                trend={data.trend}
                granularity={data.period.granularity}
              />
              <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
                <DashboardAnalyticsBreakdownCard
                  payments={data.payments}
                  vehicleTypes={data.vehicle_types}
                />
                <DashboardAnalyticsLeaderboardCard
                  vehicles={data.vehicles}
                  marketing={data.marketing}
                  destinations={data.destinations}
                  facilities={data.facilities}
                />
              </div>
            </>
          ) : null}
        </div>

        {operationsSlot ? (
          <div className="lg:col-span-4">{operationsSlot}</div>
        ) : null}
      </div>
    </div>
  );
}
