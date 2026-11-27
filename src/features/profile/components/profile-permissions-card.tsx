"use client";

import { ShieldCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { formatModuleLabel } from "@/utils/format";

interface ProfilePermissionsCardProps {
  permissions: string[];
}

export function ProfilePermissionsCard({
  permissions,
}: ProfilePermissionsCardProps): React.JSX.Element {
  const grouped = permissions.reduce<Record<string, string[]>>((acc, perm) => {
    const [mod = "lainnya"] = perm.split(".");
    acc[mod] = [...(acc[mod] ?? []), perm];
    return acc;
  }, {});

  return (
    <Card className="space-y-3 rounded-2xl border border-border bg-card p-5 shadow-2xs">
      <div className="flex items-center gap-2">
        <ShieldCheck className="size-4 text-primary" />
        <h3 className="text-sm font-bold text-foreground">
          Hak Akses Akun ({permissions.length})
        </h3>
      </div>
      <div className="space-y-2.5">
        {Object.entries(grouped).map(([mod, perms]) => (
          <div
            key={mod}
            className="rounded-xl border border-border bg-muted/30 p-2.5"
          >
            <p className="mb-1.5 text-[11px] font-bold text-foreground">
              {formatModuleLabel(mod)}
            </p>
            <div className="flex flex-wrap gap-1">
              {perms.map((p) => (
                <Badge
                  key={p}
                  variant="secondary"
                  className="font-mono text-[10px]"
                >
                  {p}
                </Badge>
              ))}
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}
