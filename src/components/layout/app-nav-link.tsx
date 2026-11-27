"use client";

import Link from "next/link";
import type { AppNavItem } from "@/config/navigation";
import { cn } from "@/lib/utils";

interface AppNavLinkProps {
  item: AppNavItem;
  active: boolean;
  rail: boolean;
  onNavigate?: () => void;
}

export function AppNavLink({
  item,
  active,
  rail,
  onNavigate,
}: AppNavLinkProps): React.JSX.Element {
  const Icon = item.icon;

  return (
    <Link
      href={item.href}
      title={rail ? item.label : undefined}
      onClick={onNavigate}
      className={cn(
        "flex items-center rounded-lg text-xs font-semibold transition-colors",
        rail ? "justify-center p-2.5" : "gap-2.5 px-3 py-2",
        active
          ? "bg-primary text-primary-foreground shadow-2xs"
          : "text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
      )}
    >
      <Icon className="size-4 shrink-0" />
      {rail ? null : <span className="truncate">{item.label}</span>}
    </Link>
  );
}
