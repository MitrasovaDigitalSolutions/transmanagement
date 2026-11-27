"use client";

import { CheckSquare, Square } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Permission } from "@/types/domain.types";
import { formatModuleLabel } from "@/utils/format";

interface PermissionMatrixProps {
  allPermissions: Permission[];
  selected: string[];
  onChange?: (next: string[]) => void;
  readOnly?: boolean;
}

const ACTION_ORDER = ["view", "create", "update", "delete"] as const;
const ACTION_LABELS: Record<string, string> = {
  view: "Lihat",
  create: "Tambah",
  update: "Ubah",
  delete: "Hapus",
  replace: "Ganti",
};

export function PermissionMatrix({
  allPermissions,
  selected,
  onChange,
  readOnly = false,
}: PermissionMatrixProps): React.JSX.Element {
  const groups = new Map<string, Permission[]>();
  for (const perm of allPermissions) {
    const [moduleKey = "other"] = perm.name.split(".");
    const existing = groups.get(moduleKey) ?? [];
    existing.push(perm);
    groups.set(moduleKey, existing);
  }

  const togglePermission = (name: string): void => {
    if (readOnly || !onChange) {
      return;
    }
    const next = selected.includes(name)
      ? selected.filter((p) => p !== name)
      : [...selected, name];
    onChange(next);
  };

  const toggleModuleAll = (perms: Permission[]): void => {
    if (readOnly || !onChange) {
      return;
    }
    const names = perms.map((p) => p.name);
    const allSelected = names.every((n) => selected.includes(n));
    const next = allSelected
      ? selected.filter((n) => !names.includes(n))
      : Array.from(new Set([...selected, ...names]));
    onChange(next);
  };

  return (
    <div className="divide-y divide-border overflow-hidden rounded-xl border border-border bg-card">
      {Array.from(groups.entries()).map(([moduleKey, perms]) => {
        const sortedPerms = [...perms].sort((a, b) => {
          const actA = a.name.split(".")[1] ?? "";
          const actB = b.name.split(".")[1] ?? "";
          const idxA = ACTION_ORDER.indexOf(actA as (typeof ACTION_ORDER)[number]);
          const idxB = ACTION_ORDER.indexOf(actB as (typeof ACTION_ORDER)[number]);
          return (idxA === -1 ? 99 : idxA) - (idxB === -1 ? 99 : idxB);
        });
        const allChecked = perms.every((p) => selected.includes(p.name));

        return (
          <div
            key={moduleKey}
            className="flex flex-col gap-2.5 p-3 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="flex items-center gap-2">
              {!readOnly ? (
                <button
                  type="button"
                  onClick={() => {
                    toggleModuleAll(perms);
                  }}
                  aria-label={`Pilih semua ${moduleKey}`}
                  className="text-primary hover:opacity-80"
                >
                  {allChecked ? (
                    <CheckSquare className="size-4" />
                  ) : (
                    <Square className="size-4 text-muted-foreground" />
                  )}
                </button>
              ) : null}
              <span className="text-xs font-bold text-foreground">
                {formatModuleLabel(moduleKey)}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {sortedPerms.map((perm) => {
                const actionKey = perm.name.split(".")[1] ?? perm.name;
                const label = ACTION_LABELS[actionKey] ?? actionKey;
                const checked = selected.includes(perm.name);
                return (
                  <button
                    key={perm.id}
                    type="button"
                    disabled={readOnly}
                    onClick={() => {
                      togglePermission(perm.name);
                    }}
                    className={cn(
                      "rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition-colors",
                      checked
                        ? "border-primary/40 bg-primary/10 text-primary"
                        : "border-border bg-muted/40 text-muted-foreground",
                      !readOnly && "cursor-pointer hover:border-primary/40"
                    )}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}
