"use client";

import { ChevronRight, Search, Users } from "lucide-react";
import { useMemo, useState } from "react";
import { EmptyState } from "@/components/feedback/empty-state";
import { Input } from "@/components/ui/input";
import { InputOption, type OptionItem } from "@/components/ui/input-option";
import { ProgressMeter } from "@/components/ui/progress-meter";
import {
  computeCollectionPct,
  formatReportMoney,
  formatReportNumber,
} from "@/features/reports/utils/report-format";
import type { MarketingReportRow } from "@/types/reports.types";
import { formatCompactRupiah } from "@/utils/format";

interface MarketingReportMobileListProps {
  rows: MarketingReportRow[];
  onSelect: (row: MarketingReportRow) => void;
}

type SortKey = "gross" | "bookings" | "passengers" | "outstanding";

const SORT_OPTIONS: OptionItem[] = [
  { value: "gross", label: "Nilai Tertinggi" },
  { value: "bookings", label: "Trip Terbanyak" },
  { value: "passengers", label: "Penumpang Terbanyak" },
  { value: "outstanding", label: "Sisa Tertinggi" },
];

function renderMarketingCard(
  row: MarketingReportRow,
  index: number,
  onSelect: (row: MarketingReportRow) => void
): React.JSX.Element {
  const collectionPct = computeCollectionPct(row.paid_amount, row.gross_booking_value);
  const remainingText =
    row.outstanding > 0 ? formatCompactRupiah(row.outstanding) : "Lunas";
  const remainingClass =
    row.outstanding > 0
      ? "font-bold text-amber-600 dark:text-amber-400"
      : "font-bold text-emerald-600 dark:text-emerald-400";

  return (
    <button
      key={`${row.marketing.id ?? "unknown"}-${index}`}
      type="button"
      onClick={() => {
        onSelect(row);
      }}
      className="w-full space-y-2.5 rounded-2xl border border-border bg-card p-3.5 text-left shadow-2xs transition-colors hover:border-primary/40 active:scale-[0.995]"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <Users className="size-4" />
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-bold text-foreground">
              {row.marketing.name ?? "Marketing tidak diketahui"}
            </p>
            <p className="truncate text-[11px] text-muted-foreground">
              {formatReportNumber(row.unique_customers)} customer ·{" "}
              {formatReportNumber(row.passengers)} penumpang
            </p>
          </div>
        </div>
        <span className="shrink-0 rounded-full bg-muted px-2 py-0.5 text-[11px] font-bold tabular-nums text-foreground">
          {formatReportNumber(row.bookings)} trip
        </span>
      </div>

      <div className="grid grid-cols-3 gap-2 rounded-xl bg-muted/35 px-2.5 py-2 text-[11px] tabular-nums">
        <div className="min-w-0">
          <span className="block text-[10px] text-muted-foreground">Nilai</span>
          <span
            title={formatReportMoney(row.gross_booking_value)}
            className="block truncate font-bold text-foreground"
          >
            {formatCompactRupiah(row.gross_booking_value)}
          </span>
        </div>
        <div className="min-w-0">
          <span className="block text-[10px] text-muted-foreground">Terbayar</span>
          <span
            title={formatReportMoney(row.paid_amount)}
            className="block truncate font-bold text-emerald-600 dark:text-emerald-400"
          >
            {formatCompactRupiah(row.paid_amount)}
          </span>
        </div>
        <div className="min-w-0">
          <span className="block text-[10px] text-muted-foreground">Sisa</span>
          <span
            title={formatReportMoney(row.outstanding)}
            className={`block truncate ${remainingClass}`}
          >
            {remainingText}
          </span>
        </div>
      </div>

      <ProgressMeter
        value={collectionPct}
        label="Pelunasan"
        valueLabel={`${collectionPct}%`}
        tone="emerald"
        size="xs"
      />

      <div className="flex items-center justify-between text-[11px] text-muted-foreground">
        <span>
          Rata-rata {formatCompactRupiah(row.average_booking_value)}
          {row.cancelled > 0 ? ` · ${row.cancelled} batal` : ""}
        </span>
        <span className="inline-flex items-center gap-0.5 font-semibold text-primary">
          <span>Detail</span>
          <ChevronRight className="size-3.5" />
        </span>
      </div>
    </button>
  );
}

/** Mobile card list for marketing reports with inline search and metric sorting. */
export function MarketingReportMobileList({
  rows,
  onSelect,
}: MarketingReportMobileListProps): React.JSX.Element {
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState<SortKey>("gross");

  const visibleRows = useMemo(() => {
    const q = search.trim().toLowerCase();
    const filtered = q
      ? rows.filter((r) =>
          (r.marketing.name ?? "Marketing tidak diketahui")
            .toLowerCase()
            .includes(q)
        )
      : rows;

    return [...filtered].sort((a, b) => {
      if (sortBy === "bookings") return b.bookings - a.bookings;
      if (sortBy === "passengers") return b.passengers - a.passengers;
      if (sortBy === "outstanding") return b.outstanding - a.outstanding;
      return b.gross_booking_value - a.gross_booking_value;
    });
  }, [rows, search, sortBy]);

  return (
    <div className="space-y-3 md:hidden">
      <div className="grid grid-cols-[1fr_auto] gap-2">
        <div className="relative min-w-0">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
            }}
            placeholder="Cari nama marketing..."
            className="h-9 rounded-xl pl-8 text-xs"
          />
        </div>
        <InputOption
          value={sortBy}
          onValueChange={(val) => {
            setSortBy(val as SortKey);
          }}
          options={SORT_OPTIONS}
          size="sm"
          className="w-36"
        />
      </div>

      {visibleRows.length === 0 ? (
        <EmptyState
          title="Belum ada data marketing"
          description="Tidak ada aktivitas marketing yang cocok dengan pencarian atau filter periode ini."
        />
      ) : (
        <div className="space-y-2.5">
          {visibleRows.map((row, idx) => renderMarketingCard(row, idx, onSelect))}
        </div>
      )}
    </div>
  );
}
