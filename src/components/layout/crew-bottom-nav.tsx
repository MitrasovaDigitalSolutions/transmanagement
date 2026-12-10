"use client";

import {
  CalendarDays,
  CalendarRange,
  Clock3,
  LayoutDashboard,
  ReceiptText,
  UserCircle,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { isNavItemActive } from "@/config/navigation";
import { canAccessDashboard, isCrewOnly } from "@/lib/auth/permissions";
import { cn } from "@/lib/utils";
import { useAuth } from "@/providers/auth-provider";

interface BottomNavItem {
  label: string;
  href: string;
  icon: LucideIcon;
}

interface CrewBottomNavProps {
  createFab?: React.ReactNode;
}

export function CrewBottomNav({
  createFab,
}: CrewBottomNavProps): React.JSX.Element | null {
  const pathname = usePathname();
  const { can, permissions } = useAuth();

  if (!can("schedules.view") && !can("bookings.view")) return null;

  const crewOnly = isCrewOnly(permissions);
  const canDashboard = canAccessDashboard(permissions);
  const canBookings = can("bookings.view");
  const showFab = Boolean(createFab) && !crewOnly && can("bookings.create");

  const renderNavLink = (item: BottomNavItem): React.JSX.Element => {
    const active = isNavItemActive(pathname, item.href);
    const Icon = item.icon;
    return (
      <Link
        key={item.href}
        href={item.href}
        className={cn(
          "flex flex-col items-center justify-center gap-0.5 py-1.5 text-[11px] font-semibold transition-colors",
          active
            ? "text-primary"
            : "text-muted-foreground hover:text-foreground"
        )}
      >
        <Icon className="size-4" />
        <span>{item.label}</span>
      </Link>
    );
  };

  if (showFab) {
    const firstLeft: BottomNavItem = canDashboard
      ? { label: "Beranda", href: "/", icon: LayoutDashboard }
      : { label: "Profil", href: "/profile", icon: UserCircle };
    const secondLeft: BottomNavItem = {
      label: "Harian",
      href: "/schedules/daily",
      icon: Clock3,
    };
    const firstRight: BottomNavItem = {
      label: "Kalender",
      href: "/schedules",
      icon: CalendarRange,
    };
    const secondRight: BottomNavItem = canBookings
      ? { label: "Booking", href: "/bookings", icon: ReceiptText }
      : { label: "Profil", href: "/profile", icon: UserCircle };

    return (
      <nav
        aria-label="Navigasi cepat"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-card/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md lg:hidden"
      >
        <div className="mx-auto grid h-14 max-w-md grid-cols-5 items-center px-1">
          {renderNavLink(firstLeft)}
          {renderNavLink(secondLeft)}
          <div className="flex justify-center">{createFab}</div>
          {renderNavLink(firstRight)}
          {renderNavLink(secondRight)}
        </div>
      </nav>
    );
  }

  const crewItems: BottomNavItem[] = canDashboard
    ? [
        { label: "Beranda", href: "/", icon: LayoutDashboard },
        { label: "Harian", href: "/schedules/daily", icon: CalendarDays },
        { label: "Kalender", href: "/schedules", icon: CalendarRange },
      ]
    : [
        { label: "Harian", href: "/schedules/daily", icon: CalendarDays },
        { label: "Kalender", href: "/schedules", icon: CalendarRange },
        { label: "Profil", href: "/profile", icon: UserCircle },
      ];

  return (
    <nav
      aria-label="Navigasi cepat"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-card/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md lg:hidden"
    >
      <div className="mx-auto grid h-14 max-w-md grid-cols-3 items-center px-2">
        {crewItems.map(renderNavLink)}
      </div>
    </nav>
  );
}
