"use client";

import { CalendarDays, Menu } from "lucide-react";
import { AppUserMenu } from "@/components/layout/app-user-menu";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { Button } from "@/components/ui/button";
import { useSidebarStore } from "@/stores/sidebar-store";
import { getJakartaTimestampLabel } from "@/utils/date";

export function AppHeader(): React.JSX.Element {
  const { toggleMobile } = useSidebarStore();
  const dateLabel = getJakartaTimestampLabel();

  return (
    <header className="sticky top-0 z-30 flex h-14 shrink-0 items-center justify-between gap-3 border-b border-border bg-card/95 px-4 backdrop-blur-sm sm:px-6 lg:pl-7">
      <div className="flex min-w-0 items-center gap-2.5">
        <Button
          type="button"
          variant="outline"
          size="icon-sm"
          onClick={toggleMobile}
          aria-label="Buka Menu"
          className="rounded-lg lg:hidden"
        >
          <Menu className="size-4" />
        </Button>

        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <CalendarDays className="hidden size-3.5 text-primary sm:inline" />
          <span className="truncate font-medium">{dateLabel}</span>
          <span className="hidden rounded bg-muted px-1.5 py-0.5 text-[10px] font-semibold text-muted-foreground sm:inline">
            WIB
          </span>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <ThemeToggle />
        <AppUserMenu />
      </div>
    </header>
  );
}
