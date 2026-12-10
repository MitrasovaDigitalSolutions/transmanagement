"use client";

import { LayoutGrid, List, Search, X } from "lucide-react";
import { InputOption, type OptionItem } from "@/components/ui/input-option";
import { cn } from "@/lib/utils";

export type MediaViewMode = "grid" | "list";

interface MediaToolbarProps {
  search: string;
  onSearchChange: (val: string) => void;
  category: string;
  onCategoryChange: (val: string) => void;
  ownerType: string;
  onOwnerTypeChange: (val: string) => void;
  viewMode: MediaViewMode;
  onViewModeChange: (mode: MediaViewMode) => void;
  totalItems: number;
}

const CATEGORY_OPTIONS: OptionItem[] = [
  { value: "", label: "Semua Kategori" },
  { value: "thumbnail", label: "Thumbnail Unit" },
  { value: "photo", label: "Foto Armada" },
  { value: "document", label: "Dokumen (STNK/KIR/SIM)" },
];

const OWNER_OPTIONS: OptionItem[] = [
  { value: "", label: "Semua Pemilik" },
  { value: "vehicle", label: "Kendaraan" },
  { value: "crew", label: "Crew" },
];

export function MediaToolbar({
  search,
  onSearchChange,
  category,
  onCategoryChange,
  ownerType,
  onOwnerTypeChange,
  viewMode,
  onViewModeChange,
  totalItems,
}: MediaToolbarProps): React.JSX.Element {
  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-3.5 shadow-2xs sm:flex-row sm:items-center sm:justify-between">
      <div className="grid flex-1 grid-cols-1 gap-2 sm:grid-cols-3">
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              onSearchChange(e.target.value);
            }}
            placeholder="Cari label atau nama file..."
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

        <InputOption
          size="sm"
          searchable={false}
          value={category}
          options={CATEGORY_OPTIONS}
          onValueChange={onCategoryChange}
        />

        <InputOption
          size="sm"
          searchable={false}
          value={ownerType}
          options={OWNER_OPTIONS}
          onValueChange={onOwnerTypeChange}
        />
      </div>

      <div className="flex shrink-0 items-center justify-between gap-2 sm:justify-end">
        <span className="inline-flex h-8 items-center rounded-lg border border-border bg-muted/50 px-2.5 text-[11px] font-semibold text-muted-foreground tabular-nums">
          Total: {totalItems}
        </span>

        <div className="inline-flex rounded-xl bg-muted p-0.5">
          <button
            type="button"
            aria-label="Tampilan grid"
            onClick={() => {
              onViewModeChange("grid");
            }}
            className={cn(
              "inline-flex size-7 items-center justify-center rounded-lg transition-colors",
              viewMode === "grid"
                ? "bg-card text-foreground shadow-2xs"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            <LayoutGrid className="size-3.5" />
          </button>
          <button
            type="button"
            aria-label="Tampilan daftar"
            onClick={() => {
              onViewModeChange("list");
            }}
            className={cn(
              "inline-flex size-7 items-center justify-center rounded-lg transition-colors",
              viewMode === "list"
                ? "bg-card text-foreground shadow-2xs"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            <List className="size-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
