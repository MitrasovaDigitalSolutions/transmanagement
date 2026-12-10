"use client";

import { useEffect, useRef } from "react";
import { FormProvider } from "react-hook-form";
import { ConfirmDialog } from "@/components/feedback/confirm-dialog";
import { ResponsiveSheet } from "@/components/ui/responsive-sheet";
import { Stepper } from "@/components/ui/stepper";
import { BookingStepCustomer } from "@/features/schedules/components/booking-step-customer";
import { BookingStepReview } from "@/features/schedules/components/booking-step-review";
import { BookingStepTrip } from "@/features/schedules/components/booking-step-trip";
import { BookingStepVehicles } from "@/features/schedules/components/booking-step-vehicles";
import { BookingWizardFooter } from "@/features/schedules/components/booking-wizard-footer";
import { useBookingWizard } from "@/features/schedules/hooks/use-booking-wizard";
import { WIZARD_STEPS } from "@/features/schedules/schemas/booking-wizard.schemas";
import type { Booking, Crew, Facility, Vehicle } from "@/types/domain.types";

export interface BookingFormModalProps {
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

function useScrollTopOnStepChange(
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

export function BookingWizardBody({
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
  const wizard = useBookingWizard({
    open,
    onOpenChange,
    booking,
    defaultVehicleId,
    defaultDate,
    vehicles,
    drivers,
    kondekturs,
  });
  const bodyViewportRef = useScrollTopOnStepChange(wizard.stepIndex);

  const title = wizard.isEdit
    ? `Edit Booking ${booking?.booking_code ?? `#${booking?.id ?? ""}`}`
    : "Buat Booking Armada";

  const description =
    wizard.stepIndex === WIZARD_STEPS.length - 1
      ? "Periksa ringkasan sebelum menyimpan transaksi booking."
      : "Ikuti langkah ringkas di bawah untuk mencatat sewa armada.";

  return (
    <>
      <ResponsiveSheet
        open={open}
        onOpenChange={onOpenChange}
        size="2xl"
        viewportRef={bodyViewportRef}
        title={title}
        description={description}
        footer={
          <BookingWizardFooter
            stepIndex={wizard.stepIndex}
            totalSteps={WIZARD_STEPS.length}
            isEdit={wizard.isEdit}
            isSaving={wizard.isSaving}
            busCount={wizard.busCount}
            dayCount={wizard.dayCount}
            totalPrice={wizard.totalPrice}
            totalDp={wizard.totalDp}
            remainingAmount={wizard.remainingAmount}
            onBack={wizard.handleBackStep}
            onNext={wizard.handleNextStep}
            onSubmit={wizard.handleSubmitWizard}
            onClose={() => {
              onOpenChange(false);
            }}
          />
        }
      >
        <div className="space-y-4">
          <Stepper
            steps={WIZARD_STEPS}
            currentIndex={wizard.stepIndex}
            onStepClick={(idx) => {
              wizard.setStepIndex(idx);
            }}
          />

          <FormProvider {...wizard.methods}>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (wizard.stepIndex === WIZARD_STEPS.length - 1) {
                  wizard.handleSubmitWizard();
                } else {
                  wizard.handleNextStep();
                }
              }}
            >
              {wizard.stepIndex === 0 ? (
                <BookingStepTrip
                  availability={wizard.availability}
                  onToggleVehicleFromPreview={wizard.toggleVehicle}
                />
              ) : null}

              {wizard.stepIndex === 1 ? (
                <BookingStepVehicles
                  vehicles={vehicles}
                  availability={wizard.availability}
                  driverOptions={wizard.driverOptions}
                  kondekturOptions={wizard.kondekturOptions}
                  canCreateCrew={wizard.canCreateCrew}
                  onCreateCrew={wizard.handleQuickCreateCrew}
                />
              ) : null}

              {wizard.stepIndex === 2 ? (
                <BookingStepCustomer
                  marketingOptions={wizard.marketingOptions}
                  facilities={facilities}
                  canCreateCrew={wizard.canCreateCrew}
                  onCreateMarketing={(name) =>
                    wizard.handleQuickCreateCrew(name, "marketing_id")
                  }
                />
              ) : null}

              {wizard.stepIndex === 3 ? (
                <BookingStepReview
                  values={wizard.methods.getValues()}
                  vehicles={vehicles}
                  crews={wizard.allCrews}
                  facilities={facilities}
                  existingSettlement={booking?.settlement_amount ?? 0}
                  isEdit={wizard.isEdit}
                  canCancel={wizard.canCancel}
                  onJumpToStep={(idx) => {
                    wizard.setStepIndex(idx);
                  }}
                  onRequestCancel={() => {
                    wizard.setConfirmCancel(true);
                  }}
                />
              ) : null}
            </form>
          </FormProvider>
        </div>
      </ResponsiveSheet>

      <ConfirmDialog
        open={wizard.confirmCancel}
        onOpenChange={wizard.setConfirmCancel}
        title="Batalkan Booking?"
        description="Seluruh jadwal armada pada booking ini akan dilepas dan kendaraan kembali tersedia di kalender."
        isLoading={wizard.isCancelling}
        onConfirm={wizard.handleConfirmCancel}
      />
    </>
  );
}
