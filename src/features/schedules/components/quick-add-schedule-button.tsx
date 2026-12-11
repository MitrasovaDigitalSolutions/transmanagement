"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { fetchScheduleLookupsAction } from "@/features/schedules/actions/schedules.actions";
import { BookingFormModal } from "@/features/schedules/components/booking-form-modal";
import { queryKeys } from "@/lib/query-keys";
import { cn } from "@/lib/utils";
import { useAuth } from "@/providers/auth-provider";
import type { Crew, Facility, Vehicle } from "@/types/domain.types";
import { todayJakarta } from "@/utils/date";

interface QuickAddScheduleButtonProps {
  className?: string;
  compactOnMobile?: boolean;
}

interface ScheduleLookupsData {
  vehicles: Vehicle[];
  drivers: Crew[];
  kondekturs: Crew[];
  facilities: Facility[];
}

async function loadScheduleLookups(): Promise<ScheduleLookupsData> {
  const result = await fetchScheduleLookupsAction();
  if (!result.success) {
    throw new Error(result.message);
  }
  return result.data;
}

export function QuickAddScheduleButton({
  className,
  compactOnMobile = false,
}: QuickAddScheduleButtonProps): React.JSX.Element | null {
  const { can } = useAuth();
  const canCreate = can("bookings.create");
  const [open, setOpen] = useState(false);
  const queryClient = useQueryClient();

  const { data } = useQuery({
    queryKey: queryKeys.schedules.lookups,
    queryFn: loadScheduleLookups,
    enabled: open && canCreate,
    staleTime: 60_000,
  });

  if (!canCreate) {
    return null;
  }

  const handlePrefetch = (): void => {
    void queryClient
      .query({
        queryKey: queryKeys.schedules.lookups,
        queryFn: loadScheduleLookups,
        staleTime: 60_000,
      })
      .catch(() => undefined);
  };

  return (
    <>
      <Button
        type="button"
        size="sm"
        onClick={() => {
          setOpen(true);
        }}
        onMouseEnter={handlePrefetch}
        onFocus={handlePrefetch}
        className={cn(
          "h-10 w-full justify-center gap-1.5 rounded-xl px-3.5 text-xs font-semibold sm:h-9 sm:w-auto",
          className
        )}
      >
        <Plus className="size-3.5 shrink-0" />
        {compactOnMobile ? (
          <>
            <span className="sm:hidden">Booking</span>
            <span className="hidden sm:inline">Buat Booking</span>
          </>
        ) : (
          <span>Buat Booking</span>
        )}
      </Button>

      <BookingFormModal
        open={open}
        onOpenChange={setOpen}
        booking={null}
        defaultVehicleId={null}
        defaultDate={todayJakarta()}
        vehicles={data?.vehicles ?? []}
        drivers={data?.drivers ?? []}
        kondekturs={data?.kondekturs ?? []}
        facilities={data?.facilities ?? []}
      />
    </>
  );
}
