"use client";

import { CalendarDays, Plus, Users } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/providers/auth-provider";

export function QuickActionsBar(): React.JSX.Element {
  const { can } = useAuth();

  return (
    <div className="flex flex-wrap items-center gap-2">
      {can("vehicles.create") ? (
        <Button
          render={<Link href="/vehicles/new" />}
          size="sm"
          className="h-9 gap-1.5 rounded-xl px-3.5 text-xs font-semibold"
        >
          <Plus className="size-3.5" />
          <span>Tambah Kendaraan</span>
        </Button>
      ) : null}
      {can("crews.create") ? (
        <Button
          render={<Link href="/crews/new" />}
          variant="outline"
          size="sm"
          className="h-9 gap-1.5 rounded-xl px-3.5 text-xs font-semibold"
        >
          <Users className="size-3.5" />
          <span>Tambah Crew</span>
        </Button>
      ) : null}
      {can("schedules.view") ? (
        <Button
          render={<Link href="/schedules/daily" />}
          variant="outline"
          size="sm"
          className="h-9 gap-1.5 rounded-xl px-3.5 text-xs font-semibold"
        >
          <CalendarDays className="size-3.5" />
          <span>Jadwal Hari Ini</span>
        </Button>
      ) : null}
    </div>
  );
}
