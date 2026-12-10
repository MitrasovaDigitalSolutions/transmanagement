"use client";

import * as React from "react";
import { Check, ChevronDown, Loader2, Plus, Search, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Scrollable } from "@/components/ui/scrollable";

export interface OptionItem {
  value: string;
  label: string;
  description?: string;
  badge?: string;
  badgeTone?: "default" | "success" | "danger";
  icon?: React.ReactNode;
  disabled?: boolean;
}

export interface InputOptionProps {
  value?: string;
  onValueChange?: (value: string) => void;
  options: OptionItem[];
  placeholder?: string;
  searchPlaceholder?: string;
  emptyText?: string;
  loading?: boolean;
  loadingText?: string;
  disabled?: boolean;
  clearable?: boolean;
  searchable?: boolean;
  leftIcon?: React.ReactNode;
  variant?: "default" | "pill";
  size?: "sm" | "md" | "lg";
  className?: string;
  id?: string;
  name?: string;
  invalid?: boolean;
  onCreateOption?: (query: string) => Promise<void> | void;
  createLabel?: (query: string) => string;
  creating?: boolean;
}

const SIZE_CLASSES: Record<NonNullable<InputOptionProps["size"]>, string> = {
  sm: "h-9 px-3 text-xs",
  md: "h-10 px-3.5 text-xs",
  lg: "h-11 px-4 text-sm",
};

const BADGE_TONE_CLASSES: Record<"default" | "success" | "danger", string> = {
  default: "border-border bg-muted text-muted-foreground",
  success:
    "border-emerald-500/25 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
  danger:
    "border-rose-500/25 bg-rose-500/10 text-rose-600 dark:text-rose-400",
};

interface InputOptionDropdownProps {
  options: OptionItem[];
  value?: string;
  search: string;
  onSearchChange: (val: string) => void;
  showSearch: boolean;
  searchPlaceholder: string;
  emptyText: string;
  loading: boolean;
  loadingText: string;
  onSelect: (val: string) => void;
  onCreateOption?: (query: string) => Promise<void> | void;
  createLabel?: (query: string) => string;
  creating?: boolean;
}

function InputOptionDropdown({
  options,
  value,
  search,
  onSearchChange,
  showSearch,
  searchPlaceholder,
  emptyText,
  loading,
  loadingText,
  onSelect,
  onCreateOption,
  createLabel,
  creating = false,
}: InputOptionDropdownProps): React.JSX.Element {
  const trimmedSearch = search.trim();
  const normalizedQuery = trimmedSearch.toLowerCase();
  const filtered = normalizedQuery
    ? options.filter(
        (opt) =>
          opt.label.toLowerCase().includes(normalizedQuery) ||
          (opt.description?.toLowerCase().includes(normalizedQuery) ?? false) ||
          opt.value.toLowerCase().includes(normalizedQuery)
      )
    : options;
  const hasExactMatch =
    normalizedQuery.length > 0 &&
    options.some((opt) => opt.label.trim().toLowerCase() === normalizedQuery);
  const canCreate = Boolean(onCreateOption && normalizedQuery.length > 0 && !hasExactMatch);

  let listContent: React.ReactNode;
  if (loading) {
    listContent = (
      <div className="flex items-center justify-center gap-2 px-3 py-6 text-xs text-muted-foreground">
        <Loader2 className="h-3.5 w-3.5 animate-spin text-primary" />
        <span>{loadingText}</span>
      </div>
    );
  } else if (filtered.length === 0 && !canCreate) {
    listContent = (
      <div className="px-3 py-6 text-center text-xs text-muted-foreground">
        {emptyText}
      </div>
    );
  } else if (filtered.length === 0) {
    listContent = (
      <div className="px-3 py-3 text-center text-[11px] text-muted-foreground">
        Tidak ada hasil cocok untuk &ldquo;{trimmedSearch}&rdquo;.
      </div>
    );
  } else {
    listContent = (
      <div className="space-y-0.5 p-1.5" role="listbox">
        {filtered.map((opt) => {
          const isSelected = value === opt.value;
          return (
            <button
              key={opt.value}
              type="button"
              disabled={opt.disabled}
              role="option"
              aria-selected={isSelected}
              onClick={() => {
                if (!opt.disabled) onSelect(opt.value);
              }}
              className={cn(
                "flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs transition-colors outline-none",
                opt.disabled
                  ? "cursor-not-allowed bg-muted/35 opacity-65"
                  : "cursor-pointer hover:bg-muted/80",
                isSelected &&
                  "bg-primary/10 font-semibold text-primary hover:bg-primary/15"
              )}
            >
              {opt.icon && (
                <span className="shrink-0 text-current">{opt.icon}</span>
              )}
              <span className="min-w-0 flex-1">
                <span className="block truncate">{opt.label}</span>
                {opt.description && (
                  <span
                    className={cn(
                      "block truncate text-[11px] font-normal",
                      opt.disabled
                        ? "text-rose-600/90 dark:text-rose-400/90"
                        : "text-muted-foreground"
                    )}
                  >
                    {opt.description}
                  </span>
                )}
              </span>
              <span className="flex shrink-0 items-center gap-1.5">
                {opt.badge ? (
                  <span
                    className={cn(
                      "rounded-full border px-2 py-0.5 text-[10px] font-bold",
                      BADGE_TONE_CLASSES[
                        opt.badgeTone ?? (opt.disabled ? "danger" : "default")
                      ]
                    )}
                  >
                    {opt.badge}
                  </span>
                ) : null}
                {isSelected ? (
                  <Check className="h-3.5 w-3.5 shrink-0 text-primary" />
                ) : null}
              </span>
            </button>
          );
        })}
      </div>
    );
  }

  return (
    <div className="flex flex-col">
      {showSearch && (
        <div className="border-b border-border/70 p-2">
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                onSearchChange(e.target.value);
              }}
              placeholder={searchPlaceholder}
              className="h-8 w-full rounded-lg border border-border bg-muted/70 pr-7 pl-8 text-xs text-foreground outline-none placeholder:text-muted-foreground focus:border-primary focus:bg-card focus:ring-2 focus:ring-primary/15"
            />
            {search.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  onSearchChange("");
                }}
                aria-label="Hapus pencarian"
                className="absolute top-1/2 right-2 -translate-y-1/2 rounded p-0.5 text-muted-foreground hover:bg-muted hover:text-muted-foreground"
              >
                <X className="h-3 w-3" />
              </button>
            )}
          </div>
        </div>
      )}

      <Scrollable className="max-h-60">{listContent}</Scrollable>

      {canCreate && onCreateOption ? (
        <div className="border-t border-border/70 p-1.5">
          <button
            type="button"
            disabled={creating}
            onClick={() => {
              void onCreateOption(trimmedSearch);
            }}
            className="flex w-full items-center gap-2 rounded-lg bg-primary/8 px-2.5 py-2 text-left text-xs font-semibold text-primary transition-colors hover:bg-primary/15 disabled:opacity-60"
          >
            {creating ? (
              <Loader2 className="h-3.5 w-3.5 shrink-0 animate-spin" />
            ) : (
              <Plus className="h-3.5 w-3.5 shrink-0" />
            )}
            <span className="truncate">
              {createLabel ? createLabel(trimmedSearch) : `Tambahkan "${trimmedSearch}"`}
            </span>
          </button>
        </div>
      ) : null}
    </div>
  );
}

export function InputOption({
  value,
  onValueChange,
  options,
  placeholder = "Pilih opsi...",
  searchPlaceholder = "Cari opsi...",
  emptyText = "Opsi tidak ditemukan.",
  loading = false,
  loadingText = "Memuat data...",
  disabled = false,
  clearable = false,
  searchable,
  leftIcon,
  variant = "default",
  size = "md",
  className,
  id,
  name,
  invalid,
  onCreateOption,
  createLabel,
  creating = false,
}: InputOptionProps): React.JSX.Element {
  const [open, setOpen] = React.useState(false);
  const [search, setSearch] = React.useState("");
  const [pendingCreate, setPendingCreate] = React.useState(false);

  const selectedOption = options.find((opt) => opt.value === value);
  const showSearch = searchable ?? options.length > 5;
  const hasValue = value !== undefined && value !== "";

  const handleOpenChange = (nextOpen: boolean): void => {
    setOpen(nextOpen);
    if (!nextOpen) {
      setSearch("");
    }
  };

  const handleSelect = (nextValue: string): void => {
    onValueChange?.(nextValue);
    setOpen(false);
    setSearch("");
  };

  const handleCreate = async (query: string): Promise<void> => {
    if (!onCreateOption) return;
    setPendingCreate(true);
    try {
      await onCreateOption(query);
      setOpen(false);
      setSearch("");
    } finally {
      setPendingCreate(false);
    }
  };

  const handleClear = (e: React.MouseEvent<HTMLSpanElement>): void => {
    e.stopPropagation();
    onValueChange?.("");
  };

  return (
    <div className="relative w-full">
      {name && <input type="hidden" name={name} value={value ?? ""} />}
      <Popover open={open} onOpenChange={handleOpenChange}>
        <PopoverTrigger
          disabled={disabled}
          render={
            <button
              id={id}
              type="button"
              disabled={disabled}
              data-invalid={invalid ? "true" : undefined}
              data-open={open || undefined}
              className={cn(
                "flex w-full items-center justify-between gap-2 border border-border bg-card font-normal text-foreground transition-all outline-none select-none",
                "hover:border-ring/50 focus-visible:border-primary focus-visible:ring-3 focus-visible:ring-primary/20",
                "data-[open]:border-primary data-[open]:ring-3 data-[open]:ring-primary/20",
                "data-[invalid=true]:border-rose-500 data-[invalid=true]:ring-3 data-[invalid=true]:ring-rose-500/20",
                "disabled:cursor-not-allowed disabled:bg-muted/60 disabled:opacity-60",
                variant === "pill" ? "rounded-full" : "rounded-xl",
                SIZE_CLASSES[size],
                className
              )}
            />
          }
        >
          <span className="flex min-w-0 flex-1 items-center gap-2 text-left">
            {leftIcon && (
              <span className="shrink-0 text-muted-foreground">{leftIcon}</span>
            )}
            {selectedOption ? (
              <span className="flex min-w-0 items-center gap-1.5 truncate font-medium text-foreground">
                {selectedOption.icon && (
                  <span className="shrink-0">{selectedOption.icon}</span>
                )}
                <span className="truncate">{selectedOption.label}</span>
              </span>
            ) : (
              <span className="truncate text-muted-foreground">{placeholder}</span>
            )}
          </span>
          <span className="flex shrink-0 items-center gap-1">
            {clearable && hasValue && !disabled && (
              <span
                role="button"
                tabIndex={-1}
                aria-label="Hapus pilihan"
                onClick={handleClear}
                className="rounded-full p-0.5 text-muted-foreground hover:bg-muted hover:text-muted-foreground"
              >
                <X className="h-3.5 w-3.5" />
              </span>
            )}
            <ChevronDown
              className={cn(
                "h-4 w-4 text-muted-foreground transition-transform duration-150",
                open && "rotate-180 text-primary"
              )}
            />
          </span>
        </PopoverTrigger>

        <PopoverContent
          className="w-(--anchor-width) min-w-[200px] overflow-hidden p-0"
          align="start"
        >
          <InputOptionDropdown
            options={options}
            value={value}
            search={search}
            onSearchChange={setSearch}
            showSearch={showSearch}
            searchPlaceholder={searchPlaceholder}
            emptyText={emptyText}
            loading={loading}
            loadingText={loadingText}
            onSelect={handleSelect}
            onCreateOption={onCreateOption ? handleCreate : undefined}
            createLabel={createLabel}
            creating={creating || pendingCreate}
          />
        </PopoverContent>
      </Popover>
    </div>
  );
}

export { InputOption as CommandSelect };
