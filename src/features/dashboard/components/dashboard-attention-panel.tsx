"use client";

import {
  AlertTriangle,
  CheckCircle2,
  FileWarning,
  IdCard,
  UserPlus,
  Wallet,
} from "lucide-react";
import Link from "next/link";
import { ExpiryBadge } from "@/components/domain/expiry-badge";
import { StatusChip } from "@/components/domain/status-chip";
import { Button } from "@/components/ui/button";
import { MoneyText } from "@/components/ui/money-text";
import { SectionCard } from "@/components/ui/section-card";
import type {
  ExpiringDocumentItem,
  ExpiringSimItem,
} from "@/features/dashboard/repositories/dashboard.repository";
import type { Booking } from "@/types/domain.types";
import { formatDateId, toDateOnly } from "@/utils/date";

interface DashboardAttentionPanelProps {
  urgentUnpaid: Booking[];
  missingDriver: Booking[];
  documents: ExpiringDocumentItem[];
  sims: ExpiringSimItem[];
  canUpdateBooking: boolean;
  onOpenBooking: (booking: Booking) => void;
  onEditBooking: (booking: Booking) => void;
  onSettleBooking: (booking: Booking) => void;
}

function renderUrgentUnpaidItem(
  b: Booking,
  canUpdateBooking: boolean,
  onOpenBooking: (booking: Booking) => void,
  onSettleBooking: (booking: Booking) => void
): React.JSX.Element {
  const dateText = formatDateId(toDateOnly(b.start_date), "d MMM");
  return (
    <div
      key={`unpaid-${b.id}`}
      className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-rose-500/25 bg-rose-500/5 p-2.5"
    >
      <button
        type="button"
        onClick={() => {
          onOpenBooking(b);
        }}
        className="flex min-w-0 flex-1 items-center gap-2.5 text-left"
      >
        <Wallet className="size-4 shrink-0 text-rose-600 dark:text-rose-400" />
        <div className="min-w-0">
          <p className="truncate text-xs font-bold text-foreground">
            {b.customer_name} · {dateText}
          </p>
          <p className="text-[11px] text-muted-foreground">
            Sisa{" "}
            <MoneyText
              amount={b.remaining_amount}
              className="font-bold text-rose-700 dark:text-rose-300"
            />
          </p>
        </div>
      </button>
      {canUpdateBooking ? (
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={() => {
            onSettleBooking(b);
          }}
          className="h-8 shrink-0 rounded-xl border-emerald-500/40 bg-emerald-500/10 px-2.5 text-[11px] font-semibold text-emerald-700 hover:bg-emerald-500/20 dark:text-emerald-300"
        >
          Tandai Lunas
        </Button>
      ) : null}
    </div>
  );
}

function renderMissingDriverItem(
  b: Booking,
  canUpdateBooking: boolean,
  onOpenBooking: (booking: Booking) => void,
  onEditBooking: (booking: Booking) => void
): React.JSX.Element {
  const dateText = formatDateId(toDateOnly(b.start_date), "d MMM");
  const vehicleNames = b.vehicles.map((bv) => bv.vehicle.name).join(", ");
  return (
    <div
      key={`driver-${b.id}`}
      className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-500/25 bg-amber-500/5 p-2.5"
    >
      <button
        type="button"
        onClick={() => {
          onOpenBooking(b);
        }}
        className="flex min-w-0 flex-1 items-center gap-2.5 text-left"
      >
        <UserPlus className="size-4 shrink-0 text-amber-600 dark:text-amber-400" />
        <div className="min-w-0">
          <p className="truncate text-xs font-bold text-foreground">
            {b.customer_name} · {dateText}
          </p>
          <p className="truncate text-[11px] text-muted-foreground">
            Driver kosong · {vehicleNames}
          </p>
        </div>
      </button>
      {canUpdateBooking ? (
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={() => {
            onEditBooking(b);
          }}
          className="h-8 shrink-0 rounded-xl px-2.5 text-[11px] font-semibold"
        >
          Atur Crew
        </Button>
      ) : null}
    </div>
  );
}

function renderExpiryRows(
  sims: ExpiringSimItem[],
  documents: ExpiringDocumentItem[]
): React.JSX.Element {
  return (
    <>
      {sims.slice(0, 4).map((sim) => (
        <Link
          key={`sim-${sim.id}`}
          href={`/crews/${sim.id}`}
          className="flex items-center justify-between gap-3 rounded-xl border border-border bg-muted/30 p-2.5 transition-colors hover:border-primary/40"
        >
          <div className="flex min-w-0 items-center gap-2.5">
            <IdCard className="size-4 shrink-0 text-primary" />
            <div className="min-w-0">
              <p className="truncate text-xs font-bold text-foreground">
                SIM {sim.simType ?? ""} · {sim.name}
              </p>
              <p className="truncate text-[11px] text-muted-foreground">
                {sim.simNumber ?? "Nomor belum dicatat"}
              </p>
            </div>
          </div>
          <ExpiryBadge expiresAt={sim.expiresAt} />
        </Link>
      ))}
      {documents.slice(0, 4).map((doc) => (
        <Link
          key={`doc-${doc.id}`}
          href={doc.ownerHref ?? "/media"}
          className="flex items-center justify-between gap-3 rounded-xl border border-border bg-muted/30 p-2.5 transition-colors hover:border-primary/40"
        >
          <div className="flex min-w-0 items-center gap-2.5">
            <FileWarning className="size-4 shrink-0 text-amber-500" />
            <div className="min-w-0">
              <p className="truncate text-xs font-bold text-foreground">{doc.label}</p>
              <p className="truncate text-[11px] text-muted-foreground">{doc.ownerName}</p>
            </div>
          </div>
          <ExpiryBadge expiresAt={doc.expiresAt} />
        </Link>
      ))}
    </>
  );
}

export function DashboardAttentionPanel({
  urgentUnpaid,
  missingDriver,
  documents,
  sims,
  canUpdateBooking,
  onOpenBooking,
  onEditBooking,
  onSettleBooking,
}: DashboardAttentionPanelProps): React.JSX.Element {
  const totalAlerts =
    urgentUnpaid.length + missingDriver.length + documents.length + sims.length;

  return (
    <div id="perlu-perhatian">
      <SectionCard
        title="Perlu Perhatian"
        subtitle="Pelunasan H-3, driver kosong, dan dokumen mendekati kedaluwarsa"
        icon={AlertTriangle}
        action={
          <StatusChip
            status={totalAlerts > 0 ? "warning" : "ready"}
            label={totalAlerts > 0 ? `${totalAlerts} Item` : "Semua Aman"}
          />
        }
      >
        {totalAlerts === 0 ? (
          <div className="flex items-center gap-2 rounded-xl border border-emerald-500/25 bg-emerald-500/5 px-3.5 py-3 text-xs font-medium text-emerald-800 dark:text-emerald-300">
            <CheckCircle2 className="size-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
            <span>
              Semua booking aman: pelunasan terpantau, kru lengkap, dan dokumen masih berlaku.
            </span>
          </div>
        ) : (
          <div className="space-y-2">
            {urgentUnpaid
              .slice(0, 4)
              .map((b) =>
                renderUrgentUnpaidItem(b, canUpdateBooking, onOpenBooking, onSettleBooking)
              )}
            {missingDriver
              .slice(0, 4)
              .map((b) =>
                renderMissingDriverItem(b, canUpdateBooking, onOpenBooking, onEditBooking)
              )}
            {renderExpiryRows(sims, documents)}
          </div>
        )}
      </SectionCard>
    </div>
  );
}
