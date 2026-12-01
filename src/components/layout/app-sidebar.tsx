"use client";

import { ChevronsLeft, ChevronsRight } from "lucide-react";
import Link from "next/link";
import { AppMobileSidebar } from "@/components/layout/app-mobile-sidebar";
import { AppNavList } from "@/components/layout/app-nav-list";
import { CompanyBrandMark } from "@/components/shared/company-brand-mark";
import { Scrollable } from "@/components/ui/scrollable";
import { env } from "@/config/env";
import { cn } from "@/lib/utils";
import { useSidebarStore } from "@/stores/sidebar-store";

interface AppSidebarProps {
  companyName?: string;
  companyLogoUrl?: string | null;
}

export function AppSidebar({
  companyName = env.NEXT_PUBLIC_APP_NAME,
  companyLogoUrl,
}: AppSidebarProps): React.JSX.Element {
  const { isCollapsed, toggle } = useSidebarStore();

  return (
    <>
      <aside
        className={cn(
          "sticky top-0 z-40 hidden h-screen shrink-0 flex-col border-r border-sidebar-border bg-sidebar text-sidebar-foreground transition-all duration-200 lg:flex",
          isCollapsed ? "w-16" : "w-60"
        )}
      >
        <button
          type="button"
          onClick={toggle}
          aria-label={isCollapsed ? "Perluas Sidebar" : "Ciutkan Sidebar"}
          title={isCollapsed ? "Perluas Menu" : "Sembunyikan Menu"}
          className="absolute top-2 -right-4 z-40 hidden h-12 w-4 cursor-pointer items-center justify-center rounded-r-lg border border-l-0 border-sidebar-border bg-sidebar text-muted-foreground shadow-xs transition-all outline-none hover:bg-sidebar-accent hover:text-primary lg:flex"
        >
          {isCollapsed ? (
            <ChevronsRight className="size-3 stroke-[2.75]" />
          ) : (
            <ChevronsLeft className="size-3 stroke-[2.75]" />
          )}
        </button>

        <div
          className={cn(
            "flex h-14 items-center border-b border-sidebar-border",
            isCollapsed ? "justify-center px-2" : "px-4"
          )}
        >
          <Link
            href="/"
            className={cn(
              "flex min-w-0 items-center gap-2.5",
              isCollapsed && "justify-center"
            )}
          >
            <CompanyBrandMark
              name={companyName}
              logoUrl={companyLogoUrl}
              size="sm"
            />
            {isCollapsed ? null : (
              <span className="min-w-0">
                <span className="block truncate text-sm font-bold tracking-tight text-foreground">
                  {companyName}
                </span>
                <span className="block truncate text-[10px] font-medium text-muted-foreground">
                  Fleet Console
                </span>
              </span>
            )}
          </Link>
        </div>

        <Scrollable className="min-h-0 flex-1">
          <AppNavList rail={isCollapsed} />
        </Scrollable>
      </aside>

      <AppMobileSidebar brandName={companyName} logoUrl={companyLogoUrl} />
    </>
  );
}
