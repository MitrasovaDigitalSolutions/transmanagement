"use client";

import {
  Bus,
  CheckCircle2,
  Clock,
  Images,
  MapPin,
  User,
  Users,
} from "lucide-react";
import { StatusChip } from "@/components/domain/status-chip";
import { SmartImage } from "@/components/shared/smart-image";
import { Button } from "@/components/ui/button";
import { ResponsiveSheet } from "@/components/ui/responsive-sheet";
import { PublicWhatsAppButton } from "@/features/public-schedules/components/public-whatsapp-button";
import { buildPublicWhatsAppUrl } from "@/features/public-schedules/utils/public-whatsapp";
import type { PublicScheduleItem, PublicVehicle } from "@/types/domain.types";
import { formatDateFullId, toTime } from "@/utils/date";
import { toStorageProxyUrl } from "@/utils/media";

export interface PublicCalendarVehicleSelection {
  vehicle: PublicVehicle;
  busySchedules: PublicScheduleItem[];
}

interface PublicCalendarVehicleDetailSheetProps {
  selection: PublicCalendarVehicleSelection | null;
  selectedDateYmd: string;
  showCrew: boolean;
  companyName: string;
  companyPhone: string | null;
  onClose: () => void;
  onOpenGallery: (vehicle: PublicVehicle) => void;
}

function renderScheduleCard(
  sched: PublicScheduleItem,
  showCrew: boolean
): React.JSX.Element {
  const timeStr = toTime(sched.departure_time);
  const isBookedStatus =
    sched.status === "booked" || sched.status === "in_use";
  const driver = showCrew && isBookedStatus ? sched.driver : null;
  const kondektur = showCrew && isBookedStatus ? sched.kondektur : null;

  return (
    <div
      key={sched.id}
      className="space-y-2.5 rounded-2xl border border-border bg-card p-3.5 shadow-2xs"
    >
      <div className="flex items-center justify-between gap-2 border-b border-border/60 pb-2">
        <span className="text-[11px] font-extrabold tracking-wide text-muted-foreground uppercase">
          Rincian Jadwal
        </span>
        <StatusChip status={sched.status} />
      </div>

      <dl className="grid grid-cols-1 gap-2 text-xs sm:grid-cols-2">
        <div className="flex items-center gap-2">
          <Clock className="size-3.5 shrink-0 text-primary" />
          <div className="min-w-0">
            <dt className="text-[10px] text-muted-foreground">Jam Berangkat</dt>
            <dd className="font-bold text-foreground tabular-nums">
              {timeStr ? `${timeStr} WIB` : "Belum ditentukan"}
            </dd>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <MapPin className="size-3.5 shrink-0 text-primary" />
          <div className="min-w-0">
            <dt className="text-[10px] text-muted-foreground">Tujuan / Rute</dt>
            <dd className="truncate font-bold text-foreground">
              {sched.destination ?? "Dalam penjadwalan"}
            </dd>
          </div>
        </div>

        {driver ? (
          <div className="flex items-center gap-2">
            <User className="size-3.5 shrink-0 text-primary" />
            <div className="min-w-0">
              <dt className="text-[10px] text-muted-foreground">Driver</dt>
              <dd className="truncate font-semibold text-foreground">{driver.name}</dd>
            </div>
          </div>
        ) : null}

        {kondektur ? (
          <div className="flex items-center gap-2">
            <Users className="size-3.5 shrink-0 text-primary" />
            <div className="min-w-0">
              <dt className="text-[10px] text-muted-foreground">Kondektur</dt>
              <dd className="truncate font-semibold text-foreground">{kondektur.name}</dd>
            </div>
          </div>
        ) : null}
      </dl>
    </div>
  );
}

export function PublicCalendarVehicleDetailSheet({
  selection,
  selectedDateYmd,
  showCrew,
  companyName,
  companyPhone,
  onClose,
  onOpenGallery,
}: PublicCalendarVehicleDetailSheetProps): React.JSX.Element {
  const vehicle = selection?.vehicle ?? null;
  const busySchedules = selection?.busySchedules ?? [];
  const isBusy = busySchedules.length > 0;
  const thumb = toStorageProxyUrl(vehicle?.thumbnail_url ?? null);
  const primaryStatus = busySchedules.at(0)?.status ?? "ready";

  const waUrl = vehicle
    ? buildPublicWhatsAppUrl(companyPhone, {
        source: "calendar",
        companyName,
        vehicle,
        dateYmd: selectedDateYmd,
        isBusy,
      })
    : null;

  const headerTop = vehicle ? (
    <div className="flex flex-wrap items-center gap-1.5">
      <StatusChip status={primaryStatus} />
      <span className="inline-flex items-center gap-1 rounded-md bg-muted px-2 py-0.5 text-[11px] font-bold text-foreground tabular-nums">
        <Users className="size-3 text-primary" />
        {vehicle.seat_capacity} kursi
      </span>
    </div>
  ) : null;

  const footer = vehicle ? (
    <div className="flex flex-col-reverse gap-2 border-t border-border bg-card px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-6">
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={onClose}
        className="h-9 w-full rounded-xl text-xs font-semibold sm:h-8 sm:w-auto sm:rounded-lg"
      >
        Tutup
      </Button>

      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => {
            onClose();
            onOpenGallery(vehicle);
          }}
          className="h-9 w-full gap-1.5 rounded-xl text-xs font-semibold sm:h-8 sm:w-auto sm:rounded-lg"
        >
          <Images className="size-3.5 text-primary" />
          <span>Galeri Foto</span>
        </Button>

        <PublicWhatsAppButton
          href={waUrl}
          label={isBusy ? "Tanya Admin WA" : "Pesan via WA"}
          className="w-full sm:w-auto"
        />
      </div>
    </div>
  ) : null;

  return (
    <ResponsiveSheet
      open={Boolean(selection)}
      onOpenChange={(nextOpen) => {
        if (!nextOpen) onClose();
      }}
      size="lg"
      headerTop={headerTop}
      title={vehicle?.name ?? "Detail Armada"}
      description={formatDateFullId(selectedDateYmd)}
      footer={footer}
    >
      {vehicle ? (
        <div className="space-y-3">
          <div className="flex items-center gap-3 rounded-2xl border border-border bg-muted/35 p-3">
            <div className="relative size-14 shrink-0 overflow-hidden rounded-xl border border-border bg-muted">
              {thumb ? (
                <SmartImage
                  src={thumb}
                  alt={vehicle.name}
                  fill
                  sizes="56px"
                  className="object-cover"
                  fallback={<Bus className="size-6 text-muted-foreground" />}
                />
              ) : (
                <div className="flex size-full items-center justify-center text-muted-foreground">
                  <Bus className="size-6" />
                </div>
              )}
            </div>
            <div className="min-w-0 flex-1 space-y-0.5">
              <p className="truncate text-sm font-extrabold text-foreground">
                {vehicle.name}
              </p>
              <p className="truncate text-xs text-muted-foreground">
                {vehicle.vehicle_type.name} · {vehicle.seat_capacity} kursi
              </p>
            </div>
          </div>

          {!isBusy ? (
            <div className="flex items-start gap-2.5 rounded-2xl border border-emerald-500/25 bg-emerald-500/10 p-3.5 text-xs text-emerald-800 dark:text-emerald-200">
              <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
              <div className="space-y-0.5">
                <p className="font-bold">Unit Tersedia pada Tanggal Ini</p>
                <p className="text-[11px] opacity-90">
                  Armada bebas jadwal pada {formatDateFullId(selectedDateYmd)}. Klik tombol WhatsApp di bawah untuk langsung menanyakan tarif dan pemesanan.
                </p>
              </div>
            </div>
          ) : (
            <div className="space-y-2.5">
              {busySchedules.map((sched) => renderScheduleCard(sched, showCrew))}
            </div>
          )}
        </div>
      ) : null}
    </ResponsiveSheet>
  );
}
