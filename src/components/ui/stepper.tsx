"use client";

import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

export interface StepperItem {
  key: string;
  label: string;
}

interface StepperProps {
  steps: readonly StepperItem[];
  currentIndex: number;
  onStepClick?: (index: number) => void;
  className?: string;
}

export function Stepper({
  steps,
  currentIndex,
  onStepClick,
  className,
}: StepperProps): React.JSX.Element {
  const total = steps.length;
  const activeStep = steps.at(currentIndex);
  const progressPct =
    total > 0 ? Math.round(((currentIndex + 1) / total) * 100) : 0;

  return (
    <div className={cn("space-y-2", className)}>
      <div className="space-y-1.5 sm:hidden">
        <div className="flex items-center justify-between text-[11px]">
          <span className="font-bold text-primary">
            Langkah {currentIndex + 1}/{total}
          </span>
          <span className="font-semibold text-foreground">
            {activeStep?.label}
          </span>
        </div>
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
          <div
            className="h-full rounded-full bg-primary transition-all duration-200"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      <ol className="hidden items-center gap-2 sm:flex">
        {steps.map((step, idx) => {
          const isCompleted = idx < currentIndex;
          const isCurrent = idx === currentIndex;
          const canJump = Boolean(onStepClick && idx < currentIndex);

          return (
            <li key={step.key} className="flex flex-1 items-center gap-2 last:flex-none">
              <button
                type="button"
                disabled={!canJump}
                onClick={() => {
                  if (canJump && onStepClick) onStepClick(idx);
                }}
                className={cn(
                  "flex items-center gap-1.5 rounded-lg px-1.5 py-1 text-xs font-semibold transition-colors",
                  canJump && "cursor-pointer hover:bg-muted",
                  !canJump && "cursor-default",
                  isCurrent && "text-primary",
                  isCompleted && "text-foreground",
                  !isCurrent && !isCompleted && "text-muted-foreground"
                )}
              >
                <span
                  className={cn(
                    "flex size-5 shrink-0 items-center justify-center rounded-full text-[10px] font-extrabold",
                    isCompleted && "bg-primary text-primary-foreground",
                    isCurrent &&
                      "border-2 border-primary bg-primary/10 text-primary",
                    !isCompleted &&
                      !isCurrent &&
                      "border border-border bg-muted text-muted-foreground"
                  )}
                >
                  {isCompleted ? <Check className="size-3" /> : idx + 1}
                </span>
                <span className="whitespace-nowrap">{step.label}</span>
              </button>
              {idx < total - 1 ? (
                <span
                  className={cn(
                    "h-px flex-1 transition-colors",
                    idx < currentIndex ? "bg-primary" : "bg-border"
                  )}
                />
              ) : null}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
