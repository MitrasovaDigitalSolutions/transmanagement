"use client";

import { CalendarDays, FileText, Sparkles } from "lucide-react";
import { SectionCard } from "@/components/ui/section-card";
import type { Booking } from "@/types/domain.types";

interface BookingDetailMetaCardProps {
  booking: Booking;
}

export function BookingDetailMetaCard({
  booking,
}: BookingDetailMetaCardProps): React.JSX.Element | null {
  const hasFacilities = Boolean(booking.facilities && booking.facilities.length > 0);
  const hasNotes = Boolean(booking.notes?.trim());
  const scheduleDays = booking.schedules.length;

  if (!hasFacilities && !hasNotes && scheduleDays === 0) return null;

  return (
    <SectionCard title="Fasilitas & Catatan" icon={Sparkles}>
      {hasFacilities ? (
        <div className="space-y-1.5">
          <p className="flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground">
            <Sparkles className="size-3.5 text-primary" />
            <span>Fasilitas Tambahan</span>
          </p>
          <div className="flex flex-wrap gap-1.5">
            {booking.facilities?.map((facility) => (
              <span
                key={facility.id}
                className="rounded-lg border border-primary/25 bg-primary/5 px-2 py-0.5 text-[11px] font-semibold text-foreground"
              >
                {facility.name}
              </span>
            ))}
          </div>
        </div>
      ) : null}

      {hasNotes ? (
        <div className="space-y-1 rounded-xl border border-border/70 bg-muted/30 p-2.5 text-xs">
          <p className="flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground">
            <FileText className="size-3.5 text-primary" />
            <span>Catatan</span>
          </p>
          <p className="whitespace-pre-line text-foreground">{booking.notes}</p>
        </div>
      ) : null}

      {scheduleDays > 0 ? (
        <p className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
          <CalendarDays className="size-3.5 text-primary" />
          <span>{scheduleDays} hari jadwal armada terikat booking ini</span>
        </p>
      ) : null}
    </SectionCard>
  );
}
