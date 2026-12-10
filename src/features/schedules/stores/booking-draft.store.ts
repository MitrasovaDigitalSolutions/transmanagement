import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { BookingFormValues } from "@/features/schedules/schemas/booking.schemas";

export interface BookingEditDraft {
  values: BookingFormValues;
  stepIndex: number;
  updatedAt: number;
}

export interface BookingDraftState {
  createDraft: BookingFormValues | null;
  createStepIndex: number;
  createUpdatedAt: number | null;
  editDrafts: Partial<Record<number, BookingEditDraft>>;
  saveCreateDraft: (values: BookingFormValues, stepIndex: number) => void;
  clearCreateDraft: () => void;
  saveEditDraft: (
    bookingId: number,
    values: BookingFormValues,
    stepIndex: number
  ) => void;
  clearEditDraft: (bookingId: number) => void;
}

export const BOOKING_DRAFT_STORAGE_KEY = "mitrasova-booking-draft-storage";

export const useBookingDraftStore = create<BookingDraftState>()(
  persist(
    (set) => ({
      createDraft: null,
      createStepIndex: 0,
      createUpdatedAt: null,
      editDrafts: {},
      saveCreateDraft: (values, stepIndex): void => {
        set({
          createDraft: values,
          createStepIndex: stepIndex,
          createUpdatedAt: Date.now(),
        });
      },
      clearCreateDraft: (): void => {
        set({
          createDraft: null,
          createStepIndex: 0,
          createUpdatedAt: null,
        });
      },
      saveEditDraft: (bookingId, values, stepIndex): void => {
        set((state) => ({
          editDrafts: {
            ...state.editDrafts,
            [bookingId]: {
              values,
              stepIndex,
              updatedAt: Date.now(),
            },
          },
        }));
      },
      clearEditDraft: (bookingId): void => {
        set((state) => ({
          editDrafts: Object.fromEntries(
            Object.entries(state.editDrafts).filter(
              ([key]) => Number(key) !== bookingId
            )
          ),
        }));
      },
    }),
    {
      name: BOOKING_DRAFT_STORAGE_KEY,
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        createDraft: state.createDraft,
        createStepIndex: state.createStepIndex,
        createUpdatedAt: state.createUpdatedAt,
        editDrafts: state.editDrafts,
      }),
    }
  )
);
