"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { FormProvider, useForm, useWatch } from "react-hook-form";
import { ConfirmDialog } from "@/components/feedback/confirm-dialog";
import { BaseDialog } from "@/components/ui/base-dialog";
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
import { BookingReviewSummary } from "@/features/schedules/components/booking-review-summary";
import { BookingTripFields } from "@/features/schedules/components/booking-trip-fields";
import { BookingVehiclesFields } from "@/features/schedules/components/booking-vehicles-fields";
import { ScheduleModalFooter } from "@/features/schedules/components/schedule-modal-footer";
import {
  bookingSchema,
  type BookingFormValues,
} from "@/features/schedules/schemas/booking.schemas";
import {
  buildBookingCrewOptions,
  buildBookingMarketingOptions,
  getBookingModalCopy,
} from "@/features/schedules/utils/booking-form-options";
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

const BOOKING_INVALIDATE_KEYS = [
  queryKeys.bookings.all,
  queryKeys.schedules.all,
  queryKeys.dashboard.all,
];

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
  const [reviewValues, setReviewValues] = useState<BookingFormValues | null>(null);

  const handleOpenChange = (nextOpen: boolean): void => {
    if (!nextOpen) setReviewValues(null);
    onOpenChange(nextOpen);
  };

  const isEdit = Boolean(booking);
  const canCancel = isEdit && booking?.status === "confirmed" && can("bookings.delete");
  const formValues = useMemo(
    () => bookingToFormValues(booking, defaultVehicleId, defaultDate),
    [booking, defaultVehicleId, defaultDate]
  );

  const methods = useForm<BookingFormValues>({ resolver: zodResolver(bookingSchema), values: formValues });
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
    mutationFn: (values) => booking ? updateBookingAction(booking.id, values) : createBookingAction(values),
    invalidateKeys: BOOKING_INVALIDATE_KEYS,
    onSuccess: () => { setReviewValues(null); methods.reset(); onOpenChange(false); },
    onError: (result) => { setReviewValues(null); applyServerErrors(result.fieldErrors); },
  });

  const cancelMutation = useCrudMutation({
    mutationFn: (id: number) => cancelBookingAction(id),
    invalidateKeys: BOOKING_INVALIDATE_KEYS,
    onSuccess: () => { setConfirmCancel(false); onOpenChange(false); },
    onError: () => { setConfirmCancel(false); },
  });

  const vehicleOptions = useMemo(
    () => buildBookingVehicleOptions({ vehicles, confirmedBookings, startDate: watchedStart, endDate: watchedEnd, excludeBookingId: booking?.id ?? null }),
    [vehicles, confirmedBookings, watchedStart, watchedEnd, booking?.id]
  );
  const driverOptions = useMemo(() => buildBookingCrewOptions(drivers, true), [drivers]);
  const kondekturOptions = useMemo(() => buildBookingCrewOptions(kondekturs, false), [kondekturs]);
  const marketingOptions = useMemo(() => buildBookingMarketingOptions(drivers, kondekturs), [drivers, kondekturs]);

  const handlePreview = methods.handleSubmit((values) => { setReviewValues(values); });
  const { title, description } = getBookingModalCopy(Boolean(reviewValues), isEdit, booking?.id);

  const formContent = reviewValues ? (
    <BookingReviewSummary
      values={reviewValues}
      isEdit={isEdit}
      isSaving={saveMutation.isPending}
      vehicles={vehicles}
      crews={drivers}
      facilities={facilities}
      onBack={() => { setReviewValues(null); }}
      onConfirm={() => { saveMutation.mutate(reviewValues); }}
    />
  ) : (
    <FormProvider {...methods}>
      <form onSubmit={(e) => { void handlePreview(e); }} className="space-y-3 pt-1">
        <BookingTripFields />
        <BookingVehiclesFields vehicles={vehicles} vehicleOptions={vehicleOptions} driverOptions={driverOptions} kondekturOptions={kondekturOptions} />
        <BookingCustomerFields marketingOptions={marketingOptions} />
        <BookingPricingFields facilities={facilities} />
        <ScheduleModalFooter
          isEdit={isEdit}
          canDelete={canCancel}
          isSaving={saveMutation.isPending}
          isDeleting={cancelMutation.isPending}
          deleteLabel="Batalkan Booking"
          createLabel="Tinjau Booking"
          onDelete={() => { setConfirmCancel(true); }}
          onCancel={() => { handleOpenChange(false); }}
        />
      </form>
    </FormProvider>
  );

  return (
    <>
      {isSmallScreen ? (
        <Sheet open={open} onOpenChange={handleOpenChange}>
          <SheetContent side="bottom" className="flex max-h-[92vh] flex-col rounded-t-3xl p-5">
            <SheetHeader className="shrink-0 border-b border-border p-0 pb-3 text-left">
              <SheetTitle className="text-base font-bold">{title}</SheetTitle>
              <SheetDescription className="text-xs">{description}</SheetDescription>
            </SheetHeader>
            <Scrollable className="min-h-0 flex-1 pr-1">{formContent}</Scrollable>
          </SheetContent>
        </Sheet>
      ) : (
        <BaseDialog open={open} onOpenChange={handleOpenChange} title={title} description={description} size="lg">
          {formContent}
        </BaseDialog>
      )}
      <ConfirmDialog
        open={confirmCancel}
        onOpenChange={setConfirmCancel}
        title="Batalkan Booking?"
        description="Seluruh jadwal armada pada booking ini akan dilepas dan kendaraan kembali tersedia di kalender."
        isLoading={cancelMutation.isPending}
        onConfirm={() => { if (booking) cancelMutation.mutate(booking.id); }}
      />
    </>
  );
}
