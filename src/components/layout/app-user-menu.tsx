"use client";

import {
  ChevronDown,
  Loader2,
  LogOut,
  ShieldCheck,
  UserCircle,
} from "lucide-react";
import Link from "next/link";
import { useState, useTransition } from "react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { logoutAction } from "@/lib/auth/auth-actions";
import { useAuth } from "@/providers/auth-provider";
import { getInitials } from "@/utils/format";

export function AppUserMenu(): React.JSX.Element {
  const { user, roles } = useAuth();
  const [open, setOpen] = useState(false);
  const [isPending, startTransition] = useTransition();

  const initials = getInitials(user.name);
  const primaryRole = roles[0] ?? "user";

  const handleLogout = (): void => {
    startTransition(async () => {
      await logoutAction();
    });
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        render={
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="h-9 gap-2 rounded-xl px-2 text-xs hover:bg-muted"
          />
        }
      >
        <Avatar size="sm">
          <AvatarFallback className="bg-primary/15 text-[10px] font-bold text-primary">
            {initials}
          </AvatarFallback>
        </Avatar>
        <span className="hidden max-w-[140px] truncate font-semibold text-foreground sm:inline">
          {user.name}
        </span>
        <ChevronDown className="size-3.5 text-muted-foreground" />
      </PopoverTrigger>

      <PopoverContent align="end" className="w-64 p-2">
        <div className="border-b border-border px-2.5 py-2">
          <p className="truncate text-xs font-bold text-foreground">
            {user.name}
          </p>
          <p className="truncate text-[11px] text-muted-foreground">
            {user.email}
          </p>
          <div className="mt-2 flex flex-wrap items-center gap-1">
            {roles.length > 0 ? (
              roles.map((role) => (
                <Badge
                  key={role}
                  variant="secondary"
                  className="gap-1 text-[10px] capitalize"
                >
                  <ShieldCheck className="size-3 text-primary" />
                  <span>{role}</span>
                </Badge>
              ))
            ) : (
              <Badge variant="secondary" className="text-[10px] capitalize">
                {primaryRole}
              </Badge>
            )}
          </div>
        </div>

        <div className="space-y-0.5 border-b border-border py-1.5">
          <Link
            href="/profile"
            onClick={() => {
              setOpen(false);
            }}
            className="flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs font-medium text-foreground/85 transition-colors hover:bg-muted"
          >
            <UserCircle className="size-3.5 text-muted-foreground" />
            <span>Profil Saya</span>
          </Link>
        </div>

        <div className="pt-1.5">
          <button
            type="button"
            disabled={isPending}
            onClick={handleLogout}
            className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-rose-600 transition-colors hover:bg-rose-50 disabled:opacity-60 dark:text-rose-400 dark:hover:bg-rose-950/60"
          >
            {isPending ? (
              <Loader2 className="size-3.5 animate-spin" />
            ) : (
              <LogOut className="size-3.5" />
            )}
            <span>{isPending ? "Keluar..." : "Keluar"}</span>
          </button>
        </div>
      </PopoverContent>
    </Popover>
  );
}
