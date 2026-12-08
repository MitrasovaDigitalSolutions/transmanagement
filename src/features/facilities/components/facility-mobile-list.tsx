"use client";

import { Pencil, Plus, Sparkles, Trash2 } from "lucide-react";
import { EmptyState } from "@/components/feedback/empty-state";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui/status-badge";
import type { Facility } from "@/types/domain.types";

interface FacilityMobileListProps {
  facilities: Facility[];
  canCreate: boolean;
  canUpdate: boolean;
  canDelete: boolean;
  onCreate: () => void;
  onEdit: (item: Facility) => void;
  onDelete: (item: Facility) => void;
}

export function FacilityMobileList({
  facilities,
  canCreate,
  canUpdate,
  canDelete,
  onCreate,
  onEdit,
  onDelete,
}: FacilityMobileListProps): React.JSX.Element {
  return (
    <div className="flex flex-col gap-2.5 md:hidden">
      {canCreate ? (
        <Button
          type="button"
          size="sm"
          onClick={onCreate}
          className="h-9 w-full gap-1.5 rounded-xl text-xs font-semibold"
        >
          <Plus className="size-4" />
          <span>Tambah Fasilitas</span>
        </Button>
      ) : null}

      {facilities.length === 0 ? (
        <EmptyState
          icon={<Sparkles className="size-6" />}
          title="Belum ada fasilitas"
          description="Tambahkan master fasilitas seperti Bantal, Selimut, Leg-Rest, atau Dispenser."
        />
      ) : (
        <div className="space-y-2.5">
          {facilities.map((item) => (
            <div
              key={item.id}
              className="flex items-start justify-between gap-3 rounded-2xl border border-border bg-card p-3.5 shadow-2xs"
            >
              <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-bold text-foreground">
                    {item.name}
                  </span>
                  <StatusBadge
                    status={item.is_active ? "active" : "inactive"}
                  />
                </div>
                {item.description ? (
                  <p className="text-xs text-muted-foreground">
                    {item.description}
                  </p>
                ) : null}
              </div>
              <div className="flex shrink-0 items-center gap-1">
                {canUpdate ? (
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    aria-label={`Edit ${item.name}`}
                    onClick={() => { onEdit(item); }}
                    className="size-8 rounded-lg"
                  >
                    <Pencil className="size-3.5" />
                  </Button>
                ) : null}
                {canDelete ? (
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    aria-label={`Hapus ${item.name}`}
                    onClick={() => { onDelete(item); }}
                    className="size-8 rounded-lg text-rose-600 hover:text-rose-700"
                  >
                    <Trash2 className="size-3.5" />
                  </Button>
                ) : null}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
