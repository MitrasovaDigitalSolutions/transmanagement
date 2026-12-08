"use client";

import { Plus, Search, X } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { InputOption, type OptionItem } from "@/components/ui/input-option";

interface CrewMobileFiltersProps {
  search: string;
  onSearchChange: (val: string) => void;
  statusValue: string;
  onStatusChange: (val: string) => void;
  statusOptions: OptionItem[];
  canCreate: boolean;
}

export function CrewMobileFilters({
  search,
  onSearchChange,
  statusValue,
  onStatusChange,
  statusOptions,
  canCreate,
}: CrewMobileFiltersProps): React.JSX.Element {
  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-3.5 md:hidden">
      <div className="relative">
        <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
        <input
          type="text"
          value={search}
          onChange={(e) => {
            onSearchChange(e.target.value);
          }}
          placeholder="Cari nama, NIK, atau telepon..."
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
        value={statusValue}
        options={statusOptions}
        onValueChange={onStatusChange}
      />
      {canCreate ? (
        <Button
          render={<Link href="/crews/new" />}
          size="sm"
          className="h-9 w-full gap-1.5 rounded-xl text-xs font-semibold"
        >
          <Plus className="size-4" />
          <span>Tambah Crew</span>
        </Button>
      ) : null}
    </div>
  );
}
