"use client";

import {
  CheckCircle2,
  Clock,
  FileWarning,
  IdCard,
  MapPin,
  UserPlus,
  Wallet,
} from "lucide-react";
import Link from "next/link";
import { ExpiryBadge } from "@/components/domain/expiry-badge";
import { StatusChip } from "@/components/domain/status-chip";
import { Button } from "@/components/ui/button";
import { MoneyText } from "@/components/ui/money-text";
import type {
  ExpiringDocumentItem,
  ExpiringSimItem,
} from "@/features/dashboard/repositories/dashboard.repository";
import { cn } from "@/lib/utils";
import type { Booking } from "@/types/domain.types";
import { formatDateId, shiftDateOnly, toDateOnly, toTime } from "@/utils/date";

function renderTodayRow(
  b: Booking,
  onOpenBooking: (b: Booking) => void
): React.JSX.Element {
  const timeStr = toTime(b.departure_time);
  const missingDriver = b.vehicles.some((bv) => !bv.driver);
  const hasPrice = b.total_price > 0 || b.dp_amount > 0;

  return (
    <button
      key={b.id}
      type="button"
      onClick={() => { onOpenBooking(b); }}
      className="flex w-full items-start justify-between gap-2 rounded-xl border border-border/80 bg-muted/25 p-2.5 text-left transition-colors hover:border-primary/40 hover:bg-muted/50"
    >
      <div className="min-w-0 flex-1 space-y-0.5">
        <p className="flex items-center gap-1.5 truncate text-xs font-extrabold text-foreground">
          {timeStr ? (
            <span className="inline-flex shrink-0 items-center gap-1 font-mono text-[11px] text-primary tabular-nums">
              <Clock className="size-3" />
              {timeStr}
            </span>
          ) : null}
          <span className="truncate">{b.customer_name}</span>
        </p>
        {b.destination ? (
          <p className="flex items-center gap-1 truncate text-[11px] text-muted-foreground">
            <MapPin className="size-3 shrink-0 text-primary" />
            <span className="truncate">{b.destination}</span>
          </p>
        ) : null}
        <p className="truncate text-[10px] font-semibold text-foreground/80">
          {b.vehicles.map((bv) => bv.vehicle.name).join(", ")}
          {missingDriver ? " · Driver kosong" : ""}
        </p>
      </div>
      {hasPrice ? <StatusChip status={b.payment_status} className="shrink-0" /> : null}
    </button>
  );
}

export function renderTodayList(
  todayBookings: Booking[],
  hasError: boolean,
  onOpenBooking: (b: Booking) => void
): React.JSX.Element {
  if (hasError) {
    return (
      <div className="rounded-xl border border-destructive/25 bg-destructive/5 px-3 py-4 text-center text-xs text-destructive">
        Gagal memuat daftar keberangkatan hari ini.
      </div>
    );
  }
  if (todayBookings.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-border bg-muted/30 px-4 py-8 text-center text-xs text-muted-foreground">
        Tidak ada keberangkatan terjadwal hari ini.
      </div>
    );
  }

  return (
    <div className="space-y-1.5">
      {todayBookings.map((b) => renderTodayRow(b, onOpenBooking))}
    </div>
  );
}

function renderUpcomingRow(
  b: Booking,
  onOpenBooking: (b: Booking) => void
): React.JSX.Element {
  const start = toDateOnly(b.start_date);
  const end = toDateOnly(b.end_date) || start;
  const dateLabel =
    start === end
      ? formatDateId(start, "d MMM")
      : `${formatDateId(start, "d MMM")}–${formatDateId(end, "d MMM")}`;
  const timeStr = toTime(b.departure_time);
  const hasPrice = b.total_price > 0 || b.dp_amount > 0;

  return (
    <button
      key={b.id}
      type="button"
      onClick={() => { onOpenBooking(b); }}
      className="flex w-full items-center justify-between gap-2 rounded-xl border border-border/80 bg-muted/20 px-2.5 py-2 text-left transition-colors hover:border-primary/40 hover:bg-muted/45"
    >
      <div className="min-w-0 flex-1">
        <p className="truncate text-xs font-bold text-foreground">
          {dateLabel}
          {timeStr ? ` ${timeStr}` : ""} · {b.customer_name}
        </p>
        <p className="truncate text-[10px] text-muted-foreground">
          {b.destination ?? "Tujuan belum diisi"} ·{" "}
          {b.vehicles.map((bv) => bv.vehicle.name).join(", ")}
        </p>
      </div>
      {hasPrice ? <StatusChip status={b.payment_status} className="shrink-0" /> : null}
    </button>
  );
}

export function renderWeekList(
  todayYmd: string,
  upcomingBookings: Booking[],
  hasError: boolean,
  onOpenBooking: (b: Booking) => void
): React.JSX.Element {
  const days = Array.from({ length: 7 }, (_, i) => {
    const ymd = shiftDateOnly(todayYmd, i + 1);
    const count = upcomingBookings.filter((b) => {
      const start = toDateOnly(b.start_date);
      const end = toDateOnly(b.end_date) || start;
      return Boolean(start && start <= ymd && end >= ymd);
    }).length;
    return { ymd, shortDay: formatDateId(ymd, "EEE"), dayNum: formatDateId(ymd, "d"), count };
  });

  return (
    <div className="space-y-2.5">
      <div className="grid grid-cols-7 gap-1">
        {days.map((d) => (
          <Link
            key={d.ymd}
            href={`/schedules/daily?date=${d.ymd}`}
            className="flex flex-col items-center rounded-xl border border-border/80 bg-muted/25 py-1.5 text-center transition-colors hover:border-primary/40 hover:bg-muted/50"
          >
            <span className="text-[9px] font-medium text-muted-foreground capitalize">
              {d.shortDay}
            </span>
            <span className="text-[11px] font-extrabold text-foreground tabular-nums">
              {d.dayNum}
            </span>
            <span
              className={cn(
                "text-[9px] font-bold tabular-nums",
                d.count > 0 ? "text-primary" : "text-muted-foreground/50"
              )}
            >
              {d.count > 0 ? `${d.count}` : "·"}
            </span>
          </Link>
        ))}
      </div>

      {hasError ? (
        <div className="rounded-xl border border-destructive/25 bg-destructive/5 px-3 py-4 text-center text-xs text-destructive">
          Gagal memuat jadwal mendatang.
        </div>
      ) : null}

      {!hasError && upcomingBookings.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border bg-muted/30 px-4 py-6 text-center text-xs text-muted-foreground">
          Belum ada keberangkatan dalam 7 hari ke depan.
        </div>
      ) : null}

      {!hasError && upcomingBookings.length > 0 ? (
        <div className="space-y-1.5">
          {upcomingBookings.slice(0, 8).map((b) => renderUpcomingRow(b, onOpenBooking))}
        </div>
      ) : null}
    </div>
  );
}

function renderUnpaidRow(
  b: Booking,
  canUpdateBooking: boolean,
  onOpenBooking: (b: Booking) => void,
  onSettleBooking: (b: Booking) => void
): React.JSX.Element {
  return (
    <div
      key={`u-${b.id}`}
      className="flex items-center justify-between gap-2 rounded-xl border border-rose-500/25 bg-rose-500/5 p-2"
    >
      <button
        type="button"
        onClick={() => { onOpenBooking(b); }}
        className="flex min-w-0 flex-1 items-center gap-2 text-left"
      >
        <Wallet className="size-3.5 shrink-0 text-rose-600" />
        <span className="min-w-0 flex-1">
          <span className="block truncate text-xs font-bold text-foreground">
            {b.customer_name} · {formatDateId(toDateOnly(b.start_date), "d MMM")}
          </span>
          <span className="block text-[10px] text-rose-700 dark:text-rose-300">
            Sisa <MoneyText amount={b.remaining_amount} className="font-bold" />
          </span>
        </span>
      </button>
      {canUpdateBooking ? (
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={() => { onSettleBooking(b); }}
          className="h-7 shrink-0 rounded-lg border-emerald-500/40 bg-emerald-500/10 px-2 text-[10px] font-semibold text-emerald-700"
        >
          Lunasi
        </Button>
      ) : null}
    </div>
  );
}

function renderDriverRow(
  b: Booking,
  canUpdateBooking: boolean,
  onOpenBooking: (b: Booking) => void,
  onEditBooking: (b: Booking) => void
): React.JSX.Element {
  return (
    <div
      key={`d-${b.id}`}
      className="flex items-center justify-between gap-2 rounded-xl border border-amber-500/25 bg-amber-500/5 p-2"
    >
      <button
        type="button"
        onClick={() => { onOpenBooking(b); }}
        className="flex min-w-0 flex-1 items-center gap-2 text-left"
      >
        <UserPlus className="size-3.5 shrink-0 text-amber-600" />
        <span className="min-w-0 flex-1">
          <span className="block truncate text-xs font-bold text-foreground">
            {b.customer_name} · {formatDateId(toDateOnly(b.start_date), "d MMM")}
          </span>
          <span className="block truncate text-[10px] text-muted-foreground">
            Driver kosong · {b.vehicles.map((bv) => bv.vehicle.name).join(", ")}
          </span>
        </span>
      </button>
      {canUpdateBooking ? (
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={() => { onEditBooking(b); }}
          className="h-7 shrink-0 rounded-lg px-2 text-[10px] font-semibold"
        >
          Atur Crew
        </Button>
      ) : null}
    </div>
  );
}

export function renderAttentionList(params: {
  urgentUnpaid: Booking[];
  missingDriver: Booking[];
  sims: ExpiringSimItem[];
  documents: ExpiringDocumentItem[];
  canUpdateBooking: boolean;
  onOpenBooking: (b: Booking) => void;
  onEditBooking: (b: Booking) => void;
  onSettleBooking: (b: Booking) => void;
}): React.JSX.Element {
  const {
    urgentUnpaid,
    missingDriver,
    sims,
    documents,
    canUpdateBooking,
    onOpenBooking,
    onEditBooking,
    onSettleBooking,
  } = params;
  const total =
    urgentUnpaid.length + missingDriver.length + sims.length + documents.length;

  if (total === 0) {
    return (
      <div className="flex items-center gap-2 rounded-xl border border-emerald-500/25 bg-emerald-500/5 px-3.5 py-5 text-xs font-medium text-emerald-800 dark:text-emerald-300">
        <CheckCircle2 className="size-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
        <span>Semua pelunasan, kru, SIM, dan dokumen armada dalam kondisi aman.</span>
      </div>
    );
  }

  return (
    <div className="space-y-1.5">
      {urgentUnpaid
        .slice(0, 4)
        .map((b) => renderUnpaidRow(b, canUpdateBooking, onOpenBooking, onSettleBooking))}
      {missingDriver
        .slice(0, 4)
        .map((b) => renderDriverRow(b, canUpdateBooking, onOpenBooking, onEditBooking))}

      {sims.slice(0, 3).map((sim) => (
        <Link
          key={`s-${sim.id}`}
          href={`/crews/${sim.id}`}
          className="flex items-center justify-between gap-2 rounded-xl border border-border bg-muted/30 p-2 text-xs hover:border-primary/40"
        >
          <span className="flex min-w-0 items-center gap-2">
            <IdCard className="size-3.5 shrink-0 text-primary" />
            <span className="truncate font-semibold">
              SIM {sim.simType ?? ""} · {sim.name}
            </span>
          </span>
          <ExpiryBadge expiresAt={sim.expiresAt} />
        </Link>
      ))}

      {documents.slice(0, 3).map((doc) => (
        <Link
          key={`doc-${doc.id}`}
          href={doc.ownerHref ?? "/media"}
          className="flex items-center justify-between gap-2 rounded-xl border border-border bg-muted/30 p-2 text-xs hover:border-primary/40"
        >
          <span className="flex min-w-0 items-center gap-2">
            <FileWarning className="size-3.5 shrink-0 text-amber-500" />
            <span className="truncate font-semibold">
              {doc.label} · {doc.ownerName}
            </span>
          </span>
          <ExpiryBadge expiresAt={doc.expiresAt} />
        </Link>
      ))}
    </div>
  );
}
