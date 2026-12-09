"use client";

import { Plus, Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { InputOption, type OptionItem } from "@/components/ui/input-option";

interface BookingMobileFiltersProps {
  search: string;
  onSearchChange: (val: string) => void;
  status: string;
  onStatusChange: (val: string) => void;
  statusOptions: OptionItem[];
  sortKey: string;
  onSortChange: (val: string) => void;
  sortOptions: OptionItem[];
  canCreate: boolean;
  onCreate: () => void;
}

export function BookingMobileFilters({
  search,
  onSearchChange,
  status,
  onStatusChange,
  statusOptions,
  sortKey,
  onSortChange,
  sortOptions,
  canCreate,
  onCreate,
}: BookingMobileFiltersProps): React.JSX.Element {
  return (
    <div className="flex flex-col gap-2.5 rounded-2xl border border-border bg-card p-3.5 md:hidden">
      <div className="relative">
        <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
        <input
          type="text"
          value={search}
          onChange={(e) => {
            onSearchChange(e.target.value);
          }}
          placeholder="Cari customer atau nomor HP..."
          className="h-9 w-full rounded-xl border border-border bg-muted/40 pr-8 pl-9 text-xs text-foreground outline-none focus:border-primary"
        />
        {search ? (
          <button
            type="button"
            aria-label="Hapus pencarian"
            onClick={() => {
              onSearchChange("");
            }}
            className="absolute top-1/2 right-2.5 -translate-y-1/2 text-muted-foreground"
          >
            <X className="size-3.5" />
          </button>
        ) : null}
      </div>
      <div className="grid grid-cols-2 gap-2">
        <InputOption
          size="sm"
          searchable={false}
          value={status}
          options={statusOptions}
          onValueChange={onStatusChange}
        />
        <InputOption
          size="sm"
          searchable={false}
          value={sortKey}
          options={sortOptions}
          onValueChange={onSortChange}
        />
      </div>
      {canCreate ? (
        <Button
          type="button"
          size="sm"
          onClick={onCreate}
          className="h-9 w-full gap-1.5 rounded-xl text-xs font-semibold"
        >
          <Plus className="size-4" />
          <span>Buat Booking</span>
        </Button>
      ) : null}
    </div>
  );
}
