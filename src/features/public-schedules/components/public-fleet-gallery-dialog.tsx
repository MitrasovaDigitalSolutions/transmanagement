"use client";

import { ChevronLeft, ChevronRight, Images } from "lucide-react";
import { useMemo, useState } from "react";
import { SmartImage } from "@/components/shared/smart-image";
import { BaseDialog } from "@/components/ui/base-dialog";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { PublicVehicle } from "@/types/domain.types";
import { toStorageProxyUrl } from "@/utils/media";

interface PublicFleetGalleryDialogProps {
  vehicle: PublicVehicle | null;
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

export function PublicFleetGalleryDialog({
  vehicle,
  onClose,
}: PublicFleetGalleryDialogProps): React.JSX.Element {
  const [activeIndex, setActiveIndex] = useState(0);
  const photos = useMemo(() => collectVehiclePhotos(vehicle), [vehicle]);
  const safeIndex =
    photos.length > 0 ? Math.min(activeIndex, photos.length - 1) : 0;
  const currentPhoto = photos.at(safeIndex);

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
        {currentPhoto && vehicle ? (
          <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl border border-border bg-muted">
            <SmartImage
              src={currentPhoto}
              alt={`${vehicle.name} foto ${safeIndex + 1}`}
              fill
              sizes="(max-width: 640px) 95vw, 600px"
              className="object-contain"
              fallback={<Images className="size-10 text-muted-foreground/50" />}
            />

            {photos.length > 1 ? (
              <>
                <Button
                  type="button"
                  variant="secondary"
                  size="icon-sm"
                  aria-label="Foto sebelumnya"
                  onClick={handlePrev}
                  className="absolute top-1/2 left-2.5 size-9 -translate-y-1/2 rounded-full shadow-sm"
                >
                  <ChevronLeft className="size-4" />
                </Button>
                <Button
                  type="button"
                  variant="secondary"
                  size="icon-sm"
                  aria-label="Foto berikutnya"
                  onClick={handleNext}
                  className="absolute top-1/2 right-2.5 size-9 -translate-y-1/2 rounded-full shadow-sm"
                >
                  <ChevronRight className="size-4" />
                </Button>
                <span className="absolute right-2.5 bottom-2.5 rounded-lg bg-slate-950/75 px-2.5 py-1 text-[11px] font-bold text-white tabular-nums">
                  {safeIndex + 1} / {photos.length}
                </span>
              </>
            ) : null}
          </div>
        ) : (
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
      </div>
    </BaseDialog>
  );
}
