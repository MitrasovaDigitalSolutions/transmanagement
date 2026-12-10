"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import type { BookingFormValues } from "@/features/schedules/schemas/booking.schemas";
import { useBookingDraftStore } from "@/features/schedules/stores/booking-draft.store";
import type { Booking } from "@/types/domain.types";

interface UseBookingDraftSyncParams {
  open: boolean;
  isPaidLocked: boolean;
  booking: Booking | null;
  formValues: BookingFormValues;
}

export function resolveInitialBookingDraft(
  booking: Booking | null,
  formValues: BookingFormValues
): { values: BookingFormValues; stepIndex: number } {
  const store = useBookingDraftStore.getState();
  if (booking) {
    const savedEdit = store.editDrafts[booking.id];
    if (savedEdit) {
      return { values: savedEdit.values, stepIndex: savedEdit.stepIndex };
    }
    return { values: formValues, stepIndex: 3 };
  }
  if (store.createDraft) {
    return { values: store.createDraft, stepIndex: store.createStepIndex };
  }
  return { values: formValues, stepIndex: 0 };
}

export function useBookingDraftSync({
  open,
  isPaidLocked,
  booking,
  formValues,
  watchedValues,
  stepIndex,
  setStepIndex,
  resetForm,
}: UseBookingDraftSyncParams & {
  watchedValues: BookingFormValues;
  stepIndex: number;
  setStepIndex: (idx: number) => void;
  resetForm: (values: BookingFormValues) => void;
}): {
  hasDraft: boolean;
  clearActiveDraft: () => void;
  handleResetDraft: () => void;
} {
  const freshSerialized = useMemo(() => JSON.stringify(formValues), [formValues]);
  const saveCreateDraft = useBookingDraftStore((s) => s.saveCreateDraft);
  const clearCreateDraft = useBookingDraftStore((s) => s.clearCreateDraft);
  const saveEditDraft = useBookingDraftStore((s) => s.saveEditDraft);
  const clearEditDraft = useBookingDraftStore((s) => s.clearEditDraft);
  const hasDraft = useBookingDraftStore((s) =>
    booking ? Boolean(s.editDrafts[booking.id]) : Boolean(s.createDraft)
  );

  useEffect(() => {
    if (!open || isPaidLocked) return;
    const currentSerialized = JSON.stringify(watchedValues);
    const defaultStep = booking ? 3 : 0;
    const store = useBookingDraftStore.getState();
    const alreadyStored = booking
      ? Boolean(store.editDrafts[booking.id])
      : Boolean(store.createDraft);
    const hasChanged =
      currentSerialized !== freshSerialized || stepIndex !== defaultStep;
    if (!alreadyStored && !hasChanged) return;

    if (booking) {
      saveEditDraft(booking.id, watchedValues, stepIndex);
    } else {
      saveCreateDraft(watchedValues, stepIndex);
    }
  }, [
    open,
    isPaidLocked,
    booking,
    watchedValues,
    stepIndex,
    freshSerialized,
    saveCreateDraft,
    saveEditDraft,
  ]);

  const clearActiveDraft = (): void => {
    if (booking) {
      clearEditDraft(booking.id);
    } else {
      clearCreateDraft();
    }
  };

  const handleResetDraft = (): void => {
    clearActiveDraft();
    setStepIndex(booking ? 3 : 0);
    resetForm(formValues);
    toast.success("Draft formulir direset.");
  };

  return { hasDraft, clearActiveDraft, handleResetDraft };
}

export function useClientHydrated(): boolean {
  const [hydrated] = useState(() => typeof window !== "undefined");
  return hydrated;
}

export function useScrollTopOnStepChange(
  stepIndex: number
): React.RefObject<HTMLDivElement | null> {
  const viewportRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport) return;
    if (typeof viewport.scrollTo === "function") {
      viewport.scrollTo({ top: 0, behavior: "smooth" });
    } else {
      viewport.scrollTop = 0;
    }
  }, [stepIndex]);

  return viewportRef;
}
