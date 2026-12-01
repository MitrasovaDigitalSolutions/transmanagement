"use client";

import Link from "next/link";
import { AppNavList } from "@/components/layout/app-nav-list";
import { CompanyBrandMark } from "@/components/shared/company-brand-mark";
import { Scrollable } from "@/components/ui/scrollable";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { useSidebarStore } from "@/stores/sidebar-store";

interface AppMobileSidebarProps {
  brandName: string;
  logoUrl?: string | null;
}

export function AppMobileSidebar({
  brandName,
  logoUrl,
}: AppMobileSidebarProps): React.JSX.Element {
  const { isMobileOpen, setMobileOpen } = useSidebarStore();

  return (
    <Sheet open={isMobileOpen} onOpenChange={setMobileOpen}>
      <SheetContent side="left" className="w-72 p-0">
        <SheetHeader className="border-b border-border px-4 py-3.5">
          <SheetTitle
            render={
              <Link
                href="/"
                onClick={() => {
                  setMobileOpen(false);
                }}
                className="flex items-center gap-2.5 text-sm font-bold tracking-tight text-foreground"
              />
            }
          >
            <CompanyBrandMark name={brandName} logoUrl={logoUrl} size="sm" />
            <span className="truncate">{brandName}</span>
          </SheetTitle>
        </SheetHeader>

        <Scrollable className="min-h-0 flex-1">
          <AppNavList
            onNavigate={() => {
              setMobileOpen(false);
            }}
          />
        </Scrollable>
      </SheetContent>
    </Sheet>
  );
}
