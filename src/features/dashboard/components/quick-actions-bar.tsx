"use client";

import { CalendarDays } from "lucide-react";
import Link from "next/link";
import type * as React from "react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/providers/auth-provider";

interface QuickActionsBarProps {
  primaryAction?: React.ReactNode;
}

export function QuickActionsBar({
  primaryAction,
}: QuickActionsBarProps): React.JSX.Element {
  const { can } = useAuth();

  return (
    <div className="grid w-full grid-cols-2 gap-2 sm:flex sm:w-auto sm:flex-wrap sm:items-center">
      {primaryAction}
      {can("schedules.view") ? (
        <Button
          render={<Link href="/schedules/daily" />}
          variant="outline"
          size="sm"
          className="h-10 w-full justify-center gap-1.5 rounded-xl px-3.5 text-xs font-semibold sm:h-9 sm:w-auto"
        >
          <CalendarDays className="size-3.5" />
          <span>Jadwal Hari Ini</span>
        </Button>
      ) : null}
    </div>
  );
}
