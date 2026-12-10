"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus } from "lucide-react";
import { useState } from "react";
import { fetchScheduleLookupsAction } from "@/features/schedules/actions/schedules.actions";
import { BookingFormModal } from "@/features/schedules/components/booking-form-modal";
import { queryKeys } from "@/lib/query-keys";
import { useAuth } from "@/providers/auth-provider";
import type { Crew, Facility, Vehicle } from "@/types/domain.types";
import { todayJakarta } from "@/utils/date";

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

export function MobileBookingFab(): React.JSX.Element | null {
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

  if (!canCreate) return null;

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
      <button
        type="button"
        aria-label="Buat Booking Baru"
        onClick={() => {
          setOpen(true);
        }}
        onTouchStart={handlePrefetch}
        onFocus={handlePrefetch}
        className="flex size-12 -translate-y-3 items-center justify-center rounded-full border-4 border-background bg-primary text-primary-foreground shadow-lg transition-transform active:scale-95"
      >
        <Plus className="size-5 stroke-[2.5]" />
      </button>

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
