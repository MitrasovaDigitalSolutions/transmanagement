"use client";

import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { Scrollable } from "@/components/ui/scrollable";
import { cn } from "@/lib/utils";
import { X } from "lucide-react";
import type * as React from "react";

export type DialogSize = "sm" | "md" | "lg" | "xl" | "2xl" | "3xl";

const DIALOG_SIZE_CLASSES: Record<DialogSize, string> = {
  sm: "sm:max-w-md w-full",
  md: "sm:max-w-lg w-full",
  lg: "sm:max-w-xl w-full",
  xl: "sm:max-w-2xl w-full",
  "2xl": "sm:max-w-3xl w-full",
  "3xl": "sm:max-w-4xl w-full",
};

export interface BaseDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title?: React.ReactNode;
  description?: React.ReactNode;
  headerRight?: React.ReactNode;
  headerBottom?: React.ReactNode;
  size?: DialogSize;
  maxWidth?: string;
  className?: string;
  children: React.ReactNode;
  showCloseButton?: boolean;
  scrollable?: boolean;
  footer?: React.ReactNode;
  contentId?: string;
  viewportRef?: React.Ref<HTMLDivElement>;
}

export function BaseDialog({
  open,
  onOpenChange,
  title,
  description,
  headerRight,
  headerBottom,
  size = "lg",
  maxWidth,
  className,
  children,
  showCloseButton = true,
  scrollable = true,
  footer,
  contentId,
  viewportRef,
}: BaseDialogProps): React.JSX.Element {
  const sizeClass = maxWidth ? cn("w-full", maxWidth) : DIALOG_SIZE_CLASSES[size];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        id={contentId}
        showCloseButton={false}
        className={cn(
          "flex max-h-[90vh] flex-col gap-0 overflow-hidden rounded-2xl border border-border bg-card p-0 text-card-foreground shadow-2xl",
          sizeClass,
          className
        )}
      >
        {title ? (
          <div className="shrink-0 space-y-2 border-b border-border px-5 pt-4 pb-3.5 sm:px-6 sm:pt-5">
            <div
              className={cn(
                "flex justify-between gap-3",
                description ? "items-start" : "items-center"
              )}
            >
              <div className="min-w-0 flex-1">
                <DialogTitle className="flex items-center gap-2 text-base font-bold text-foreground">
                  {title}
                </DialogTitle>
                {description ? (
                  <DialogDescription className="mt-0.5 text-xs text-muted-foreground">
                    {description}
                  </DialogDescription>
                ) : null}
              </div>

              <div className="flex shrink-0 items-center gap-1.5">
                {headerRight}
                {showCloseButton ? (
                  <DialogClose className="flex size-8 cursor-pointer items-center justify-center rounded-lg border-none bg-transparent text-muted-foreground transition-all hover:bg-muted hover:text-foreground">
                    <X className="size-4" />
                    <span className="sr-only">Tutup</span>
                  </DialogClose>
                ) : null}
              </div>
            </div>

            {headerBottom}
          </div>
        ) : null}

        {scrollable ? (
          <Scrollable
            viewportRef={viewportRef}
            className={cn(
              "min-h-0 flex-1 px-5 pt-4 sm:px-6",
              footer ? "pb-4" : "pb-5 sm:pb-6"
            )}
            scrollbarClassName="z-40"
          >
            {children}
          </Scrollable>
        ) : (
          <div
            className={cn(
              "min-h-0 flex-1 px-5 pt-4 sm:px-6",
              footer ? "pb-4" : "pb-5 sm:pb-6"
            )}
          >
            {children}
          </div>
        )}

        {footer ? <div className="shrink-0">{footer}</div> : null}
      </DialogContent>
    </Dialog>
  );
}
