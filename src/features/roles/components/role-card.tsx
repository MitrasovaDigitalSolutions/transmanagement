"use client";

import { Eye, Lock, Pencil, Shield, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { StatusBadge } from "@/components/ui/status-badge";
import type { Role } from "@/types/domain.types";

interface RoleCardProps {
  role: Role;
  totalPermissions: number;
  canUpdate: boolean;
  canDelete: boolean;
  onView: (role: Role) => void;
  onEdit: (role: Role) => void;
  onDelete: (role: Role) => void;
}

export function RoleCard({
  role,
  totalPermissions,
  canUpdate,
  canDelete,
  onView,
  onEdit,
  onDelete,
}: RoleCardProps): React.JSX.Element {
  const isImmutable = role.name === "superadmin";

  return (
    <Card className="flex flex-col justify-between gap-4 rounded-2xl border border-border bg-card p-5 shadow-2xs">
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <div className="flex size-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <Shield className="size-4" />
            </div>
            <StatusBadge status={role.name} showDot={false} />
          </div>

          {isImmutable ? (
            <Badge variant="outline" className="gap-1 text-[10px]">
              <Lock className="size-3" />
              <span>Terkunci</span>
            </Badge>
          ) : null}
        </div>

        <p className="text-xs text-muted-foreground">
          <strong className="text-foreground">{role.permissions.length}</strong>{" "}
          izin aktif dari {totalPermissions} total permission
        </p>

        <div className="flex flex-wrap gap-1">
          {role.permissions.slice(0, 6).map((perm) => (
            <span
              key={perm}
              className="rounded-md bg-muted px-2 py-0.5 font-mono text-[10px] text-muted-foreground"
            >
              {perm}
            </span>
          ))}
          {role.permissions.length > 6 ? (
            <span className="rounded-md bg-primary/10 px-2 py-0.5 text-[10px] font-semibold text-primary">
              +{role.permissions.length - 6} lainnya
            </span>
          ) : null}
        </div>
      </div>

      <div className="flex items-center gap-1.5 border-t border-border pt-3">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => {
            onView(role);
          }}
          className="h-8 flex-1 gap-1.5 rounded-lg text-xs"
        >
          <Eye className="size-3.5" />
          <span>Lihat Matriks</span>
        </Button>

        {canUpdate ? (
          <Button
            type="button"
            variant="outline"
            size="icon-sm"
            disabled={isImmutable}
            title={
              isImmutable ? "Role superadmin tidak dapat diubah" : "Edit Role"
            }
            aria-label={`Edit ${role.name}`}
            onClick={() => {
              onEdit(role);
            }}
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
            disabled={isImmutable}
            title={
              isImmutable ? "Role superadmin tidak dapat dihapus" : "Hapus Role"
            }
            aria-label={`Hapus ${role.name}`}
            onClick={() => {
              onDelete(role);
            }}
            className="size-8 rounded-lg text-rose-600 hover:bg-rose-50 disabled:opacity-40 dark:text-rose-400 dark:hover:bg-rose-950/60"
          >
            <Trash2 className="size-3.5" />
          </Button>
        ) : null}
      </div>
    </Card>
  );
}
