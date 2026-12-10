"use client";

import {
  BookingWizardBody,
  type BookingFormModalProps,
} from "@/features/schedules/components/booking-wizard-body";

export function BookingFormModal(
  props: BookingFormModalProps
): React.JSX.Element | null {
  if (!props.open) return null;
  const resetKey = `${props.booking?.id ?? "new"}-${props.defaultVehicleId ?? ""}-${props.defaultDate}`;
  return <BookingWizardBody key={resetKey} {...props} />;
}
