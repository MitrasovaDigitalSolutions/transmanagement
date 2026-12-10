"use client";

import { ChevronLeft, ChevronRight, Images } from "lucide-react";
import { useMemo, useState } from "react";
import { SmartImage } from "@/components/shared/smart-image";
import { BaseDialog } from "@/components/ui/base-dialog";
import { Button } from "@/components/ui/button";
import { PublicWhatsAppButton } from "@/features/public-schedules/components/public-whatsapp-button";
import { buildPublicWhatsAppUrl } from "@/features/public-schedules/utils/public-whatsapp";
import { cn } from "@/lib/utils";
import type { PublicVehicle } from "@/types/domain.types";
import { toStorageProxyUrl } from "@/utils/media";

interface PublicFleetGalleryDialogProps {
  vehicle: PublicVehicle | null;
  companyName?: string;
  companyPhone?: string | null;
  onClose: () => void;
}

function collectVehiclePhotos(vehicle: PublicVehicle | null): string[] {
  if (!vehicle) return [];
  const rawUrls = [
    vehicle.thumbnail_url,
    ...(vehicle.photos ?? []).map((p) => p.url),
    ...(vehicle.gallery_urls ?? []),
  ];
  const seen = new Set<string>();
  for (const rawUrl of rawUrls) {
    const resolved = toStorageProxyUrl(rawUrl);
    if (resolved) seen.add(resolved);
  }
  return Array.from(seen);
}

function renderGalleryStage(
  vehicle: PublicVehicle | null,
  currentPhoto: string | undefined,
  safeIndex: number,
  totalPhotos: number,
  onPrev: () => void,
  onNext: () => void
): React.JSX.Element {
  if (!currentPhoto || !vehicle) {
    return (
      <div className="flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-border bg-muted/40 px-4 py-12 text-center">
        <div className="flex size-12 items-center justify-center rounded-2xl bg-card text-muted-foreground shadow-2xs">
          <Images className="size-6" />
        </div>
        <p className="text-xs font-bold text-foreground">
          Belum ada foto untuk armada ini.
        </p>
        <p className="max-w-xs text-[11px] text-muted-foreground">
          Daftar foto armada akan tampil di sini setelah diunggah oleh admin.
        </p>
      </div>
    );
  }

  return (
    <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl border border-border bg-muted">
      <SmartImage
        src={currentPhoto}
        alt={`${vehicle.name} foto ${safeIndex + 1}`}
        fill
        sizes="(max-width: 640px) 95vw, 600px"
        className="object-contain"
        fallback={<Images className="size-10 text-muted-foreground/50" />}
      />

      {totalPhotos > 1 ? (
        <>
          <Button
            type="button"
            variant="secondary"
            size="icon-sm"
            aria-label="Foto sebelumnya"
            onClick={onPrev}
            className="absolute top-1/2 left-2.5 size-9 -translate-y-1/2 rounded-full shadow-sm"
          >
            <ChevronLeft className="size-4" />
          </Button>
          <Button
            type="button"
            variant="secondary"
            size="icon-sm"
            aria-label="Foto berikutnya"
            onClick={onNext}
            className="absolute top-1/2 right-2.5 size-9 -translate-y-1/2 rounded-full shadow-sm"
          >
            <ChevronRight className="size-4" />
          </Button>
          <span className="absolute right-2.5 bottom-2.5 rounded-lg bg-slate-950/75 px-2.5 py-1 text-[11px] font-bold text-white tabular-nums">
            {safeIndex + 1} / {totalPhotos}
          </span>
        </>
      ) : null}
    </div>
  );
}

export function PublicFleetGalleryDialog({
  vehicle,
  companyName = "Mitra Trans",
  companyPhone = null,
  onClose,
}: PublicFleetGalleryDialogProps): React.JSX.Element {
  const [activeIndex, setActiveIndex] = useState(0);
  const photos = useMemo(() => collectVehiclePhotos(vehicle), [vehicle]);
  const safeIndex =
    photos.length > 0 ? Math.min(activeIndex, photos.length - 1) : 0;
  const currentPhoto = photos.at(safeIndex);
  const waUrl = vehicle
    ? buildPublicWhatsAppUrl(companyPhone, {
        source: "gallery",
        companyName,
        vehicle,
      })
    : null;

  const handlePrev = (): void => {
    if (photos.length <= 1) return;
    setActiveIndex((prev) => (prev - 1 + photos.length) % photos.length);
  };

  const handleNext = (): void => {
    if (photos.length <= 1) return;
    setActiveIndex((prev) => (prev + 1) % photos.length);
  };

  return (
    <BaseDialog
      open={Boolean(vehicle)}
      onOpenChange={(nextOpen) => {
        if (!nextOpen) onClose();
      }}
      title={vehicle ? `Galeri ${vehicle.name}` : undefined}
      description={
        vehicle
          ? `${vehicle.vehicle_type.name} (${vehicle.seat_capacity} kursi)`
          : undefined
      }
      size="lg"
    >
      <div className="space-y-3 pt-1">
        {renderGalleryStage(
          vehicle,
          currentPhoto,
          safeIndex,
          photos.length,
          handlePrev,
          handleNext
        )}

        {photos.length > 1 && vehicle ? (
          <div className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-1">
            {photos.map((photo, idx) => (
              <button
                key={photo}
                type="button"
                aria-label={`Lihat foto ${idx + 1}`}
                onClick={() => {
                  setActiveIndex(idx);
                }}
                className={cn(
                  "relative size-14 shrink-0 overflow-hidden rounded-lg border-2 bg-muted transition-all",
                  idx === safeIndex
                    ? "border-primary ring-2 ring-primary/20"
                    : "border-border opacity-70 hover:opacity-100"
                )}
              >
                <SmartImage
                  src={photo}
                  alt={`${vehicle.name} thumbnail ${idx + 1}`}
                  fill
                  sizes="56px"
                  className="object-cover"
                />
              </button>
            ))}
          </div>
        ) : null}

        {photos.length === 1 ? (
          <p className="text-center text-[11px] text-muted-foreground">
            Menampilkan foto utama armada. Daftar foto galeri tambahan belum
            tersedia.
          </p>
        ) : null}

        {vehicle ? (
          <div className="flex flex-col-reverse gap-2 border-t border-border pt-3 sm:flex-row sm:items-center sm:justify-between">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onClose}
              className="h-9 w-full rounded-xl text-xs font-semibold sm:h-8 sm:w-auto sm:rounded-lg"
            >
              Tutup
            </Button>
            <PublicWhatsAppButton
              href={waUrl}
              label="Tanya Armada via WA"
              className="w-full sm:w-auto"
            />
          </div>
        ) : null}
      </div>
    </BaseDialog>
  );
}
