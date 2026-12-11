"use client";

import { AlertTriangle, ArrowRight, CalendarCheck2 } from "lucide-react";
import Link from "next/link";
import { Scrollable } from "@/components/ui/scrollable";
import { SectionCard } from "@/components/ui/section-card";
import {
  renderAttentionList,
  renderTodayList,
  renderWeekList,
} from "@/features/dashboard/components/dashboard-operations-renderers";
import type {
  ExpiringDocumentItem,
  ExpiringSimItem,
} from "@/features/dashboard/repositories/dashboard.repository";
import { cn } from "@/lib/utils";
import type { Booking } from "@/types/domain.types";

export type OperationsTab = "today" | "week" | "attention";

interface DashboardOperationsPanelProps {
  activeTab: OperationsTab;
  onTabChange: (tab: OperationsTab) => void;
  todayYmd: string;
  todayBookings: Booking[];
  upcomingBookings: Booking[];
  urgentUnpaid: Booking[];
  missingDriver: Booking[];
  documents: ExpiringDocumentItem[];
  sims: ExpiringSimItem[];
  hasBookingError?: boolean;
  canUpdateBooking: boolean;
  onOpenBooking: (booking: Booking) => void;
  onEditBooking: (booking: Booking) => void;
  onSettleBooking: (booking: Booking) => void;
}

export function DashboardOperationsPanel(
  props: DashboardOperationsPanelProps
): React.JSX.Element {
  const { activeTab, onTabChange, todayYmd, todayBookings, upcomingBookings } = props;
  const alertCount =
    props.urgentUnpaid.length +
    props.missingDriver.length +
    props.sims.length +
    props.documents.length;

  const tabs: { key: OperationsTab; label: string; count: number; alert?: boolean }[] = [
    { key: "today", label: "Hari Ini", count: todayBookings.length },
    { key: "week", label: "7 Hari", count: upcomingBookings.length },
    { key: "attention", label: "Perhatian", count: alertCount, alert: alertCount > 0 },
  ];

  const headerLink =
    activeTab === "week"
      ? { href: "/schedules", label: "Kalender" }
      : { href: "/schedules/daily", label: "Jadwal Harian" };

  return (
    <SectionCard
      title="Operasional"
      icon={activeTab === "attention" ? AlertTriangle : CalendarCheck2}
      className="flex h-full flex-col p-3.5 sm:p-4"
      action={
        <Link
          href={headerLink.href}
          className="inline-flex shrink-0 items-center gap-1 text-[11px] font-semibold text-primary hover:underline"
        >
          <span>{headerLink.label}</span>
          <ArrowRight className="size-3" />
        </Link>
      }
    >
      <div className="grid grid-cols-3 gap-1 rounded-xl border border-border bg-muted/60 p-1">
        {tabs.map((t) => {
          const isActive = activeTab === t.key;
          return (
            <button
              key={t.key}
              type="button"
              onClick={() => { onTabChange(t.key); }}
              className={cn(
                "flex h-8 items-center justify-center gap-1 rounded-lg px-1.5 text-[11px] font-semibold whitespace-nowrap transition-colors",
                isActive
                  ? "bg-card text-foreground shadow-2xs"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <span>{t.label}</span>
              <span
                className={cn(
                  "rounded-full px-1.5 py-0 text-[10px] font-bold tabular-nums",
                  t.alert
                    ? "bg-rose-500/15 text-rose-600 dark:text-rose-400"
                    : "bg-muted text-muted-foreground"
                )}
              >
                {t.count}
              </span>
            </button>
          );
        })}
      </div>

      <Scrollable className="max-h-[340px] flex-1 lg:h-[388px] lg:max-h-[388px]">
        {activeTab === "today"
          ? renderTodayList(todayBookings, Boolean(props.hasBookingError), props.onOpenBooking)
          : null}
        {activeTab === "week"
          ? renderWeekList(todayYmd, upcomingBookings, Boolean(props.hasBookingError), props.onOpenBooking)
          : null}
        {activeTab === "attention"
          ? renderAttentionList({
              urgentUnpaid: props.urgentUnpaid,
              missingDriver: props.missingDriver,
              sims: props.sims,
              documents: props.documents,
              canUpdateBooking: props.canUpdateBooking,
              onOpenBooking: props.onOpenBooking,
              onEditBooking: props.onEditBooking,
              onSettleBooking: props.onSettleBooking,
            })
          : null}
      </Scrollable>
    </SectionCard>
  );
}
