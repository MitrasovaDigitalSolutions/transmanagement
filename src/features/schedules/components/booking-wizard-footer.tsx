"use client";

import { ArrowLeft, ArrowRight, CheckCircle2, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { MoneyText } from "@/components/ui/money-text";
import { StickyActionBar } from "@/components/ui/sticky-action-bar";

interface BookingWizardFooterProps {
  stepIndex: number;
  totalSteps: number;
  isEdit: boolean;
  isSaving: boolean;
  busCount: number;
  dayCount: number;
  totalPrice: number;
  totalDp: number;
  remainingAmount: number;
  onBack: () => void;
  onNext: () => void;
  onSubmit: () => void;
  onClose: () => void;
}

const NEXT_LABELS = [
  "Lanjut: Pilih Armada",
  "Lanjut: Pemesan",
  "Tinjau Booking",
] as const;

export function BookingWizardFooter({
  stepIndex,
  totalSteps,
  isEdit,
  isSaving,
  busCount,
  dayCount,
  totalPrice,
  totalDp,
  remainingAmount,
  onBack,
  onNext,
  onSubmit,
  onClose,
}: BookingWizardFooterProps): React.JSX.Element {
  const isReviewStep = stepIndex === totalSteps - 1;
  const hasPricing = totalPrice > 0 || totalDp > 0;

  const summary = hasPricing ? (
    <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-muted/40 px-3 py-1.5 text-[11px]">
      <span className="text-muted-foreground">
        {busCount} unit · {dayCount} hari
      </span>
      <div className="flex flex-wrap items-center gap-3">
        <span>
          Total <MoneyText amount={totalPrice} className="font-bold text-foreground" />
        </span>
        <span>
          DP <MoneyText amount={totalDp} className="font-bold text-emerald-700 dark:text-emerald-300" />
        </span>
        <span>
          Sisa <MoneyText amount={remainingAmount} className="font-bold text-amber-700 dark:text-amber-300" />
        </span>
      </div>
    </div>
  ) : undefined;

  const leftAction =
    stepIndex > 0 ? (
      <Button
        type="button"
        variant="outline"
        size="sm"
        disabled={isSaving}
        onClick={onBack}
        className="h-10 gap-1.5 rounded-xl px-3.5 text-xs font-semibold sm:h-9"
      >
        <ArrowLeft className="size-3.5" />
        <span>Kembali</span>
      </Button>
    ) : (
      <Button
        type="button"
        variant="ghost"
        size="sm"
        onClick={onClose}
        className="h-10 rounded-xl px-3 text-xs font-semibold sm:h-9"
      >
        Batal
      </Button>
    );

  const rightAction = isReviewStep ? (
    <Button
      type="button"
      size="sm"
      disabled={isSaving}
      onClick={onSubmit}
      className="h-10 flex-1 gap-1.5 rounded-xl px-5 text-xs font-semibold sm:h-9 sm:flex-none"
    >
      {isSaving ? (
        <>
          <Loader2 className="size-3.5 animate-spin" />
          <span>Menyimpan...</span>
        </>
      ) : (
        <>
          <CheckCircle2 className="size-3.5" />
          <span>{isEdit ? "Simpan Perubahan" : "Simpan Booking"}</span>
        </>
      )}
    </Button>
  ) : (
    <Button
      type="button"
      size="sm"
      onClick={onNext}
      className="h-10 flex-1 gap-1.5 rounded-xl px-4 text-xs font-semibold sm:h-9 sm:flex-none"
    >
      <span>{NEXT_LABELS[stepIndex] ?? "Lanjut"}</span>
      <ArrowRight className="size-3.5" />
    </Button>
  );

  return <StickyActionBar summary={summary} left={leftAction} right={rightAction} />;
}
