"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { FormProvider, useForm, useWatch } from "react-hook-form";
import { ConfirmDialog } from "@/components/feedback/confirm-dialog";
import { BaseDialog } from "@/components/ui/base-dialog";
import type { OptionItem } from "@/components/ui/input-option";
import { Scrollable } from "@/components/ui/scrollable";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import {
  cancelBookingAction,
  createBookingAction,
  fetchConfirmedBookingsAction,
  updateBookingAction,
} from "@/features/schedules/actions/bookings.actions";
import { BookingCustomerFields } from "@/features/schedules/components/booking-customer-fields";
import { BookingPricingFields } from "@/features/schedules/components/booking-pricing-fields";
import { BookingTripFields } from "@/features/schedules/components/booking-trip-fields";
import { BookingVehiclesFields } from "@/features/schedules/components/booking-vehicles-fields";
import { ScheduleModalFooter } from "@/features/schedules/components/schedule-modal-footer";
import {
  bookingSchema,
  type BookingFormValues,
} from "@/features/schedules/schemas/booking.schemas";
import {
  bookingToFormValues,
  buildBookingVehicleOptions,
} from "@/features/schedules/utils/booking-helpers";
import { useCrudMutation } from "@/hooks/use-crud-mutation";
import { useIsSmallScreen } from "@/hooks/use-is-small-screen";
import { useServerErrors } from "@/hooks/use-server-errors";
import { queryKeys } from "@/lib/query-keys";
import { useAuth } from "@/providers/auth-provider";
import type { Booking, Crew, Facility, Vehicle } from "@/types/domain.types";

interface BookingFormModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  booking: Booking | null;
  defaultVehicleId: number | null;
  defaultDate: string;
  vehicles: Vehicle[];
  drivers: Crew[];
  kondekturs: Crew[];
  facilities?: Facility[];
}

function toCrewOptions(crews: Crew[], isDriver: boolean): OptionItem[] {
  return crews.map((c) => {
    let description = c.phone ?? undefined;
    if (isDriver) {
      description = c.sim_type ? `SIM ${c.sim_type}` : c.phone ?? undefined;
    }
    return { value: String(c.id), label: c.name, description };
  });
}

const BOOKING_INVALIDATE_KEYS = [
  queryKeys.bookings.all,
  queryKeys.schedules.all,
  queryKeys.dashboard.all,
];

function toMarketingOptions(drivers: Crew[], kondekturs: Crew[]): OptionItem[] {
  const seen = new Map<number, Crew>();
  for (const crew of [...drivers, ...kondekturs]) {
    seen.set(crew.id, crew);
  }
  return Array.from(seen.values())
    .sort((a, b) => a.name.localeCompare(b.name, "id"))
    .map((c) => ({
      value: String(c.id),
      label: c.name,
      description: c.phone ?? (c.sim_type ? `SIM ${c.sim_type}` : undefined),
    }));
}

export function BookingFormModal({
  open,
  onOpenChange,
  booking,
  defaultVehicleId,
  defaultDate,
  vehicles,
  drivers,
  kondekturs,
  facilities = [],
}: BookingFormModalProps): React.JSX.Element {
  const { can } = useAuth();
  const isSmallScreen = useIsSmallScreen();
  const [confirmCancel, setConfirmCancel] = useState(false);

  const isEdit = Boolean(booking);
  const canCancel =
    isEdit && booking?.status === "confirmed" && can("bookings.delete");
  const formValues = useMemo(
    () => bookingToFormValues(booking, defaultVehicleId, defaultDate),
    [booking, defaultVehicleId, defaultDate]
  );

  const methods = useForm<BookingFormValues>({
    resolver: zodResolver(bookingSchema),
    values: formValues,
  });
  const applyServerErrors = useServerErrors(methods.setError);
  const watchedStart = useWatch({ control: methods.control, name: "start_date" });
  const watchedEnd = useWatch({ control: methods.control, name: "end_date" });

  const { data: confirmedBookings = [] } = useQuery({
    queryKey: queryKeys.bookings.confirmed,
    queryFn: async () => {
      const res = await fetchConfirmedBookingsAction();
      return res.success ? res.data : [];
    },
    enabled: open && can("bookings.view"),
    staleTime: 30_000,
  });

  const saveMutation = useCrudMutation<BookingFormValues, Booking>({
    mutationFn: (values) =>
      booking ? updateBookingAction(booking.id, values) : createBookingAction(values),
    invalidateKeys: BOOKING_INVALIDATE_KEYS,
    onSuccess: () => { methods.reset(); onOpenChange(false); },
    onError: (result) => { applyServerErrors(result.fieldErrors); },
  });

  const cancelMutation = useCrudMutation({
    mutationFn: (id: number) => cancelBookingAction(id),
    invalidateKeys: BOOKING_INVALIDATE_KEYS,
    onSuccess: () => { setConfirmCancel(false); onOpenChange(false); },
    onError: () => { setConfirmCancel(false); },
  });

  const vehicleOptions = useMemo(
    () =>
      buildBookingVehicleOptions({
        vehicles,
        confirmedBookings,
        startDate: watchedStart,
        endDate: watchedEnd,
        excludeBookingId: booking?.id ?? null,
      }),
    [vehicles, confirmedBookings, watchedStart, watchedEnd, booking?.id]
  );
  const driverOptions = useMemo(() => toCrewOptions(drivers, true), [drivers]);
  const kondekturOptions = useMemo(() => toCrewOptions(kondekturs, false), [kondekturs]);
  const marketingOptions = useMemo(() => toMarketingOptions(drivers, kondekturs), [drivers, kondekturs]);

  const handleSubmit = methods.handleSubmit((values) => { saveMutation.mutate(values); });
  const title = isEdit ? `Edit Booking #${booking?.id ?? ""}` : "Buat Booking Armada";
  const description = isEdit
    ? "Ubah data customer, jadwal, armada/crew, atau pembayaran secara atomik."
    : "Catat penyewaan armada. Jadwal pada rentang tanggal akan otomatis terkunci di kalender.";

  const formContent = (
    <FormProvider {...methods}>
      <form onSubmit={(e) => { void handleSubmit(e); }} className="space-y-3 pt-1">
        <BookingTripFields />
        <BookingVehiclesFields
          vehicles={vehicles}
          vehicleOptions={vehicleOptions}
          driverOptions={driverOptions}
          kondekturOptions={kondekturOptions}
        />
        <BookingCustomerFields marketingOptions={marketingOptions} />
        <BookingPricingFields facilities={facilities} />
        <ScheduleModalFooter
          isEdit={isEdit}
          canDelete={canCancel}
          isSaving={saveMutation.isPending}
          isDeleting={cancelMutation.isPending}
          deleteLabel="Batalkan Booking"
          createLabel="Simpan Booking"
          onDelete={() => { setConfirmCancel(true); }}
          onCancel={() => { onOpenChange(false); }}
        />
      </form>
    </FormProvider>
  );

  return (
    <>
      {isSmallScreen ? (
        <Sheet open={open} onOpenChange={onOpenChange}>
          <SheetContent
            side="bottom"
            className="flex max-h-[92vh] flex-col rounded-t-3xl p-5"
          >
            <SheetHeader className="shrink-0 border-b border-border p-0 pb-3 text-left">
              <SheetTitle className="text-base font-bold">{title}</SheetTitle>
              <SheetDescription className="text-xs">
                {description}
              </SheetDescription>
            </SheetHeader>
            <Scrollable className="min-h-0 flex-1 pr-1">{formContent}</Scrollable>
          </SheetContent>
        </Sheet>
      ) : (
        <BaseDialog
          open={open}
          onOpenChange={onOpenChange}
          title={title}
          description={description}
          size="lg"
        >
          {formContent}
        </BaseDialog>
      )}

      <ConfirmDialog
        open={confirmCancel}
        onOpenChange={setConfirmCancel}
        title="Batalkan Booking?"
        description="Seluruh jadwal armada pada booking ini akan dilepas dan kendaraan kembali tersedia di kalender."
        isLoading={cancelMutation.isPending}
        onConfirm={() => {
          if (booking) cancelMutation.mutate(booking.id);
        }}
      />
    </>
  );
}
