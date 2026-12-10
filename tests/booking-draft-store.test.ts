import { beforeEach, describe, expect, it } from "vitest";
import { resolveInitialBookingDraft } from "@/features/schedules/hooks/use-booking-draft-sync";
import type { BookingFormValues } from "@/features/schedules/schemas/booking.schemas";
import {
  BOOKING_DRAFT_STORAGE_KEY,
  useBookingDraftStore,
} from "@/features/schedules/stores/booking-draft.store";
import type { Booking } from "@/types/domain.types";

function makeFormValues(overrides?: Partial<BookingFormValues>): BookingFormValues {
  return {
    customer_name: "",
    customer_phone: "",
    customer_email: "",
    customer_address: "",
    destination: "",
    pickup_point: "",
    start_date: "2026-12-20",
    end_date: "2026-12-20",
    departure_time: "07:00",
    passenger_count: "",
    marketing_id: "",
    facility_ids: [],
    notes: "",
    vehicles: [
      { vehicle_id: "", price: "", dp_amount: "", driver_id: "", kondektur_id: "" },
    ],
    ...overrides,
  };
}

describe("useBookingDraftStore Zustand persistence", () => {
  beforeEach(() => {
    localStorage.clear();
    useBookingDraftStore.getState().clearCreateDraft();
  });

  it("persists create draft and step index in localStorage and restores on remount", () => {
    const saved = makeFormValues({
      customer_name: "PT Jaya",
      destination: "Yogyakarta",
      vehicles: [
        { vehicle_id: "2", price: "4500000", dp_amount: "1000000", driver_id: "", kondektur_id: "" },
      ],
    });

    useBookingDraftStore.getState().saveCreateDraft(saved, 2);

    const raw = localStorage.getItem(BOOKING_DRAFT_STORAGE_KEY);
    expect(raw).not.toBeNull();
    expect(raw).toContain("PT Jaya");

    const restored = resolveInitialBookingDraft(null, makeFormValues());
    expect(restored.stepIndex).toBe(2);
    expect(restored.values.customer_name).toBe("PT Jaya");
    expect(restored.values.destination).toBe("Yogyakarta");

    useBookingDraftStore.getState().clearCreateDraft();
    const afterClear = resolveInitialBookingDraft(null, makeFormValues());
    expect(afterClear.stepIndex).toBe(0);
    expect(afterClear.values.customer_name).toBe("");
  });

  it("isolates edit drafts by booking id and preserves review step default when empty", () => {
    const mockBooking = { id: 42 } as Booking;
    const freshEdit = makeFormValues({ customer_name: "Original Name" });

    const defaultEdit = resolveInitialBookingDraft(mockBooking, freshEdit);
    expect(defaultEdit.stepIndex).toBe(3);
    expect(defaultEdit.values.customer_name).toBe("Original Name");

    const edited = makeFormValues({ customer_name: "Edited Name" });
    useBookingDraftStore.getState().saveEditDraft(42, edited, 1);

    const restoredEdit = resolveInitialBookingDraft(mockBooking, freshEdit);
    expect(restoredEdit.stepIndex).toBe(1);
    expect(restoredEdit.values.customer_name).toBe("Edited Name");

    useBookingDraftStore.getState().clearEditDraft(42);
    expect(resolveInitialBookingDraft(mockBooking, freshEdit).stepIndex).toBe(3);
  });
});
