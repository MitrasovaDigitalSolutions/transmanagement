"use client";

import { Loader2, LogOut } from "lucide-react";
import { useTransition } from "react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { StatusBadge } from "@/components/ui/status-badge";
import { ProfileThemeSelector } from "@/features/profile/components/profile-theme-card";
import { logoutAction } from "@/lib/auth/auth-actions";
import type { AuthUser } from "@/types/domain.types";
import { getInitials } from "@/utils/format";

interface ProfileHeaderCardProps {
  user: AuthUser;
  roles: string[];
}

export function ProfileHeaderCard({
  user,
  roles,
}: ProfileHeaderCardProps): React.JSX.Element {
  const [isLoggingOut, startLogout] = useTransition();

  return (
    <Card className="rounded-2xl border border-border bg-card p-5 shadow-2xs sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-4">
        <div className="flex items-center gap-3.5">
          <Avatar className="size-12">
            <AvatarFallback className="bg-primary/15 text-sm font-extrabold text-primary">
              {getInitials(user.name)}
            </AvatarFallback>
          </Avatar>
          <div>
            <h2 className="text-base font-extrabold text-foreground">
              {user.name}
            </h2>
            <p className="text-xs text-muted-foreground">{user.email}</p>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {roles.map((role) => (
                <StatusBadge key={role} status={role} showDot={false} />
              ))}
            </div>
          </div>
        </div>

        <Button
          type="button"
          variant="destructive"
          size="sm"
          disabled={isLoggingOut}
          onClick={() => {
            startLogout(async () => {
              await logoutAction();
            });
          }}
          className="h-9 gap-1.5 rounded-xl px-4 text-xs font-semibold"
        >
          {isLoggingOut ? (
            <Loader2 className="size-3.5 animate-spin" />
          ) : (
            <LogOut className="size-3.5" />
          )}
          <span>{isLoggingOut ? "Keluar..." : "Logout"}</span>
        </Button>
      </div>

      <ProfileThemeSelector />
    </Card>
  );
}
