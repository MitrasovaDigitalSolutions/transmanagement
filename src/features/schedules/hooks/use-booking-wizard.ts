"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { type Path, useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import {
  cancelBookingAction,
  createBookingAction,
  fetchConfirmedBookingsAction,
  quickCreateCrewAction,
  updateBookingAction,
} from "@/features/schedules/actions/bookings.actions";
import {
  resolveInitialBookingDraft,
  useBookingDraftSync,
} from "@/features/schedules/hooks/use-booking-draft-sync";
import {
  findFirstErrorStep,
  validateBookingStep,
  WIZARD_STEPS,
} from "@/features/schedules/schemas/booking-wizard.schemas";
import {
  bookingSchema,
  type BookingFormValues,
} from "@/features/schedules/schemas/booking.schemas";
import { classifyVehiclesForRange, toggleVehicleInRows } from "@/features/schedules/utils/booking-availability";
import {
  buildBookingCrewOptions,
  buildBookingMarketingOptions,
} from "@/features/schedules/utils/booking-form-options";
import {
  bookingToFormValues,
  computeBookingPricing,
  countBookingDays,
  isBookingLockedByPaid,
  sumVehicleDps,
  sumVehiclePrices,
} from "@/features/schedules/utils/booking-helpers";
import { useCrudMutation } from "@/hooks/use-crud-mutation";
import { useServerErrors } from "@/hooks/use-server-errors";
import { queryKeys } from "@/lib/query-keys";
import { useAuth } from "@/providers/auth-provider";
import type { Booking, Crew, Vehicle } from "@/types/domain.types";

const BOOKING_INVALIDATE_KEYS = [
  queryKeys.bookings.all,
  queryKeys.schedules.all,
  queryKeys.dashboard.all,
];

interface UseBookingWizardParams {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  booking: Booking | null;
  defaultVehicleId: number | null;
  defaultDate: string;
  vehicles: Vehicle[];
  drivers: Crew[];
  kondekturs: Crew[];
}

function mergeCrewsList(base: Crew[], extra: Crew[]): Crew[] {
  const map = new Map<number, Crew>();
  for (const item of base) map.set(item.id, item);
  for (const item of extra) map.set(item.id, item);
  return Array.from(map.values()).sort((a, b) => a.name.localeCompare(b.name, "id"));
}

export interface UseBookingWizardResult {
  isEdit: boolean;
  canCancel: boolean;
  canCreateCrew: boolean;
  hasDraft: boolean;
  stepIndex: number;
  setStepIndex: (idx: number) => void;
  confirmCancel: boolean;
  setConfirmCancel: (open: boolean) => void;
  methods: ReturnType<typeof useForm<BookingFormValues>>;
  watchedValues: BookingFormValues;
  allCrews: Crew[];
  availability: ReturnType<typeof classifyVehiclesForRange>;
  driverOptions: ReturnType<typeof buildBookingCrewOptions>;
  kondekturOptions: ReturnType<typeof buildBookingCrewOptions>;
  marketingOptions: ReturnType<typeof buildBookingMarketingOptions>;
  busCount: number;
  dayCount: number;
  totalPrice: number;
  totalDp: number;
  remainingAmount: number;
  isSaving: boolean;
  isCancelling: boolean;
  toggleVehicle: (vehicleId: string) => void;
  handleQuickCreateCrew: (name: string, targetField: Path<BookingFormValues>) => Promise<void>;
  handleNextStep: () => void;
  handleBackStep: () => void;
  handleSubmitWizard: () => void;
  handleConfirmCancel: () => void;
  handleResetDraft: () => void;
  discardActiveDraft: () => void;
}

export function useBookingWizard({
  open,
  onOpenChange,
  booking,
  defaultVehicleId,
  defaultDate,
  vehicles,
  drivers,
  kondekturs,
}: UseBookingWizardParams): UseBookingWizardResult {
  const { can } = useAuth();
  const queryClient = useQueryClient();
  const isEdit = Boolean(booking);
  const isPaidLocked = isBookingLockedByPaid(booking);
  const canCancel =
    isEdit && booking?.status === "confirmed" && !isPaidLocked && can("bookings.delete");
  const canCreateCrew = can("crews.create");

  const formValues = useMemo(
    () => bookingToFormValues(booking, defaultVehicleId, defaultDate),
    [booking, defaultVehicleId, defaultDate]
  );
  const [initialSession] = useState(() =>
    resolveInitialBookingDraft(booking, formValues)
  );
  const [stepIndex, setStepIndex] = useState<number>(() => initialSession.stepIndex);
  const [confirmCancel, setConfirmCancel] = useState(false);
  const [addedCrews, setAddedCrews] = useState<Crew[]>([]);

  const methods = useForm<BookingFormValues>({
    resolver: zodResolver(bookingSchema),
    defaultValues: initialSession.values,
  });
  const applyServerErrors = useServerErrors(methods.setError);
  const watchedValues = useWatch({ control: methods.control }) as BookingFormValues;

  const { hasDraft, clearActiveDraft, handleResetDraft } = useBookingDraftSync({
    open,
    isPaidLocked,
    booking,
    formValues,
    watchedValues,
    stepIndex,
    setStepIndex,
    resetForm: methods.reset,
  });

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
    onSuccess: () => { clearActiveDraft(); methods.reset(formValues); onOpenChange(false); },
    onError: (result) => { applyServerErrors(result.fieldErrors); setStepIndex(findFirstErrorStep(result.fieldErrors)); },
  });

  const cancelMutation = useCrudMutation({
    mutationFn: (id: number) => cancelBookingAction(id),
    invalidateKeys: BOOKING_INVALIDATE_KEYS,
    onSuccess: () => { clearActiveDraft(); setConfirmCancel(false); onOpenChange(false); },
    onError: () => { setConfirmCancel(false); },
  });

  const allDrivers = useMemo(() => mergeCrewsList(drivers, addedCrews), [drivers, addedCrews]);
  const allKondekturs = useMemo(() => mergeCrewsList(kondekturs, addedCrews), [kondekturs, addedCrews]);
  const allCrews = useMemo(() => mergeCrewsList([...allDrivers, ...allKondekturs], []), [allDrivers, allKondekturs]);

  const availability = useMemo(
    () =>
      classifyVehiclesForRange({
        vehicles,
        confirmedBookings,
        startDate: watchedValues.start_date,
        endDate: watchedValues.end_date,
        excludeBookingId: booking?.id ?? null,
      }),
    [vehicles, confirmedBookings, watchedValues.start_date, watchedValues.end_date, booking?.id]
  );

  const driverOptions = useMemo(() => buildBookingCrewOptions(allDrivers, true), [allDrivers]);
  const kondekturOptions = useMemo(() => buildBookingCrewOptions(allKondekturs, false), [allKondekturs]);
  const marketingOptions = useMemo(() => buildBookingMarketingOptions(allDrivers, allKondekturs), [allDrivers, allKondekturs]);

  const validVehicles = watchedValues.vehicles.filter((r) => Boolean(r.vehicle_id));
  const totalPrice = sumVehiclePrices(validVehicles);
  const totalDp = sumVehicleDps(validVehicles);
  const { remainingAmount } = computeBookingPricing(totalPrice, totalDp, booking?.settlement_amount ?? 0);

  return {
    isEdit, canCancel, canCreateCrew, hasDraft, stepIndex, setStepIndex, confirmCancel, setConfirmCancel,
    methods, watchedValues, allCrews, availability, driverOptions, kondekturOptions, marketingOptions,
    busCount: validVehicles.length,
    dayCount: countBookingDays(watchedValues.start_date, watchedValues.end_date),
    totalPrice, totalDp, remainingAmount,
    isSaving: saveMutation.isPending, isCancelling: cancelMutation.isPending,
    toggleVehicle: (vehicleId: string): void => {
      methods.setValue("vehicles", toggleVehicleInRows(methods.getValues("vehicles"), vehicleId), { shouldValidate: true });
    },
    handleQuickCreateCrew: async (name: string, targetField: Path<BookingFormValues>): Promise<void> => {
      const res = await quickCreateCrewAction(name);
      if (!res.success) { toast.error(res.message); return; }
      setAddedCrews((prev) => [...prev, res.data]);
      methods.setValue(targetField, String(res.data.id), { shouldValidate: true });
      toast.success(res.message);
      void queryClient.invalidateQueries({ queryKey: queryKeys.crews.all });
      void queryClient.invalidateQueries({ queryKey: queryKeys.schedules.lookups });
    },
    handleNextStep: (): void => {
      if (validateBookingStep(stepIndex, methods.getValues(), methods.setError, methods.clearErrors)) {
        setStepIndex((prev) => Math.min(WIZARD_STEPS.length - 1, prev + 1));
      }
    },
    handleBackStep: (): void => { setStepIndex((prev) => Math.max(0, prev - 1)); },
    handleSubmitWizard: (): void => {
      if (isPaidLocked) return;
      void methods.handleSubmit(
        (values) => { saveMutation.mutate(values); },
        (errors) => { setStepIndex(findFirstErrorStep(errors as Record<string, string[]>)); }
      )();
    },
    handleConfirmCancel: (): void => { if (booking) cancelMutation.mutate(booking.id); },
    handleResetDraft,
    discardActiveDraft: (): void => {
      clearActiveDraft();
      methods.reset(formValues);
    },
  };
}
