"use client";

import { Search, X } from "lucide-react";
import { useMemo, useState } from "react";
import { EmptyState } from "@/components/feedback/empty-state";
import { PublicFleetCard } from "@/features/public-schedules/components/public-fleet-card";
import { PublicFleetGalleryDialog } from "@/features/public-schedules/components/public-fleet-gallery-dialog";
import type { PublicVehicle } from "@/types/domain.types";

interface PublicFleetCatalogProps {
  vehicles: PublicVehicle[];
  companyName?: string;
  companyPhone?: string | null;
  onOpenGallery?: (vehicle: PublicVehicle) => void;
}

export function PublicFleetCatalog({
  vehicles,
  companyName = "Mitra Trans",
  companyPhone = null,
  onOpenGallery,
}: PublicFleetCatalogProps): React.JSX.Element {
  const [search, setSearch] = useState("");
  const [localGalleryVehicle, setLocalGalleryVehicle] =
    useState<PublicVehicle | null>(null);

  const handleOpenGallery = onOpenGallery ?? setLocalGalleryVehicle;

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return vehicles;
    return vehicles.filter((v) => {
      const haystack = [
        v.name,
        v.code,
        v.vehicle_type.name,
        `${v.seat_capacity} kursi`,
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [vehicles, search]);

  return (
    <div className="space-y-3.5">
      {vehicles.length > 0 ? (
        <div className="flex flex-col gap-2.5 rounded-2xl border border-border bg-card p-3 shadow-2xs sm:flex-row sm:items-center sm:justify-between sm:p-3.5">
          <div className="relative min-w-0 flex-1 sm:max-w-sm">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-muted-foreground" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
              }}
              placeholder="Cari armada, kode, tipe, atau kapasitas..."
              aria-label="Cari daftar armada"
              className="h-9 w-full rounded-xl border border-border bg-muted/40 pr-8 pl-8 text-xs text-foreground outline-none focus:border-primary"
            />
            {search ? (
              <button
                type="button"
                aria-label="Hapus pencarian"
                onClick={() => {
                  setSearch("");
                }}
                className="absolute top-1/2 right-2.5 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                <X className="size-3.5" />
              </button>
            ) : null}
          </div>

          <span className="text-xs font-bold text-muted-foreground tabular-nums">
            {filtered.length} Unit Armada
          </span>
        </div>
      ) : null}

      {filtered.length === 0 ? (
        <EmptyState
          title="Armada tidak ditemukan"
          description={
            search.trim()
              ? "Tidak ada armada yang cocok dengan kata kunci pencarian Anda."
              : "Belum ada armada aktif yang tersedia saat ini."
          }
          actionLabel={search.trim() ? "Reset Pencarian" : undefined}
          onAction={
            search.trim()
              ? () => {
                  setSearch("");
                }
              : undefined
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((vehicle, idx) => (
            <PublicFleetCard
              key={vehicle.id}
              vehicle={vehicle}
              accentIndex={idx}
              companyName={companyName}
              companyPhone={companyPhone}
              onOpenGallery={handleOpenGallery}
            />
          ))}
        </div>
      )}

      {!onOpenGallery ? (
        <PublicFleetGalleryDialog
          key={localGalleryVehicle?.id ?? "closed"}
          vehicle={localGalleryVehicle}
          companyName={companyName}
          companyPhone={companyPhone}
          onClose={() => {
            setLocalGalleryVehicle(null);
          }}
        />
      ) : null}
    </div>
  );
}
