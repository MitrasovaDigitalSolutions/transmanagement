"use client";

import { CalendarDays, CalendarRange, ReceiptText, UserCircle } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { isNavItemActive } from "@/config/navigation";
import { cn } from "@/lib/utils";
import { useAuth } from "@/providers/auth-provider";

export function CrewBottomNav(): React.JSX.Element | null {
  const pathname = usePathname();
  const { can } = useAuth();

  const items = [
    ...(can("schedules.view")
      ? [
          {
            label: "Harian",
            href: "/schedules/daily",
            icon: CalendarDays,
          },
          {
            label: "Kalender",
            href: "/schedules",
            icon: CalendarRange,
          },
        ]
      : []),
    ...(can("bookings.view")
      ? [
          {
            label: "Booking",
            href: "/bookings",
            icon: ReceiptText,
          },
        ]
      : []),
    {
      label: "Profil",
      href: "/profile",
      icon: UserCircle,
    },
  ];

  if (items.length === 0) {
    return null;
  }

  return (
    <nav
      aria-label="Navigasi Cepat Mobile"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-card/95 backdrop-blur-md lg:hidden"
    >
      <div className="mx-auto flex h-16 max-w-md items-center justify-around px-2">
        {items.map((item) => {
          const Icon = item.icon;
          const active = isNavItemActive(pathname, item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex min-w-16 flex-col items-center justify-center gap-1 rounded-xl px-3 py-1.5 text-[11px] font-semibold transition-colors",
                active
                  ? "text-primary"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <span
                className={cn(
                  "flex h-7 w-12 items-center justify-center rounded-full transition-colors",
                  active && "bg-primary/12 text-primary"
                )}
              >
                <Icon className="size-4" />
              </span>
              <span className="truncate">{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
