"use client";

import { Bus } from "lucide-react";
import Link from "next/link";
import { AppNavList } from "@/components/layout/app-nav-list";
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
}

export function AppMobileSidebar({
  brandName,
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
            <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-2xs">
              <Bus className="size-4" />
            </span>
            <span>{brandName}</span>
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
