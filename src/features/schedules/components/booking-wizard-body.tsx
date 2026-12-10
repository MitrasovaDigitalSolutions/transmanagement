"use client";

import { RotateCcw } from "lucide-react";
import { useState } from "react";
import { FormProvider } from "react-hook-form";
import { ConfirmDialog } from "@/components/feedback/confirm-dialog";
import { Button } from "@/components/ui/button";
import { ResponsiveSheet } from "@/components/ui/responsive-sheet";
import { Stepper } from "@/components/ui/stepper";
import { BookingCloseConfirmDialog } from "@/features/schedules/components/booking-close-confirm-dialog";
import { BookingStepCustomer } from "@/features/schedules/components/booking-step-customer";
import { BookingStepReview } from "@/features/schedules/components/booking-step-review";
import { BookingStepTrip } from "@/features/schedules/components/booking-step-trip";
import { BookingStepVehicles } from "@/features/schedules/components/booking-step-vehicles";
import { BookingWizardFooter } from "@/features/schedules/components/booking-wizard-footer";
import { useScrollTopOnStepChange } from "@/features/schedules/hooks/use-booking-draft-sync";
import {
  useBookingWizard,
  type UseBookingWizardResult,
} from "@/features/schedules/hooks/use-booking-wizard";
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

function renderResetDraftButton(
  hasDraft: boolean,
  onReset: () => void
): React.JSX.Element | undefined {
  if (!hasDraft) return undefined;
  return (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      onClick={onReset}
      className="h-8 gap-1 rounded-lg px-2 text-[11px] font-semibold text-muted-foreground hover:text-foreground"
    >
      <RotateCcw className="size-3" />
      <span>Reset Draft</span>
    </Button>
  );
}

function renderBookingStepContent(params: {
  wizard: UseBookingWizardResult;
  vehicles: Vehicle[];
  facilities: Facility[];
  existingSettlement: number;
}): React.JSX.Element | null {
  const { wizard, vehicles, facilities, existingSettlement } = params;
  if (wizard.stepIndex === 0) {
    return (
      <BookingStepTrip
        availability={wizard.availability}
        onToggleVehicleFromPreview={wizard.toggleVehicle}
      />
    );
  }
  if (wizard.stepIndex === 1) {
    return (
      <BookingStepVehicles
        vehicles={vehicles}
        availability={wizard.availability}
        driverOptions={wizard.driverOptions}
        kondekturOptions={wizard.kondekturOptions}
        canCreateCrew={wizard.canCreateCrew}
        onCreateCrew={wizard.handleQuickCreateCrew}
      />
    );
  }
  if (wizard.stepIndex === 2) {
    return (
      <BookingStepCustomer
        marketingOptions={wizard.marketingOptions}
        facilities={facilities}
        canCreateCrew={wizard.canCreateCrew}
        onCreateMarketing={(name) =>
          wizard.handleQuickCreateCrew(name, "marketing_id")
        }
      />
    );
  }
  if (wizard.stepIndex === 3) {
    return (
      <BookingStepReview
        values={wizard.methods.getValues()}
        vehicles={vehicles}
        crews={wizard.allCrews}
        facilities={facilities}
        existingSettlement={existingSettlement}
        isEdit={wizard.isEdit}
        canCancel={wizard.canCancel}
        onJumpToStep={(idx) => {
          wizard.setStepIndex(idx);
        }}
        onRequestCancel={() => {
          wizard.setConfirmCancel(true);
        }}
      />
    );
  }
  return null;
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
  const [confirmCloseOpen, setConfirmCloseOpen] = useState(false);

  const handleRequestClose = (): void => {
    if (wizard.hasDraft && !wizard.isSaving) {
      setConfirmCloseOpen(true);
      return;
    }
    onOpenChange(false);
  };

  const handleSheetOpenChange = (nextOpen: boolean): void => {
    if (nextOpen) {
      onOpenChange(true);
      return;
    }
    handleRequestClose();
  };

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
        onOpenChange={handleSheetOpenChange}
        size="2xl"
        viewportRef={bodyViewportRef}
        title={title}
        description={description}
        headerRight={renderResetDraftButton(wizard.hasDraft, wizard.handleResetDraft)}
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
            onClose={handleRequestClose}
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
              {renderBookingStepContent({
                wizard,
                vehicles,
                facilities,
                existingSettlement: booking?.settlement_amount ?? 0,
              })}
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

      <BookingCloseConfirmDialog
        open={confirmCloseOpen}
        onOpenChange={setConfirmCloseOpen}
        onContinueEditing={() => {
          setConfirmCloseOpen(false);
        }}
        onCloseKeepDraft={() => {
          setConfirmCloseOpen(false);
          onOpenChange(false);
        }}
        onDiscardDraftAndClose={() => {
          wizard.discardActiveDraft();
          setConfirmCloseOpen(false);
          onOpenChange(false);
        }}
      />
    </>
  );
}
