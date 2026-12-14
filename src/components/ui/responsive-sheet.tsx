"use client";

import { X } from "lucide-react";
import type * as React from "react";
import { BaseDialog, type DialogSize } from "@/components/ui/base-dialog";
import { DialogClose } from "@/components/ui/dialog";
import { Scrollable } from "@/components/ui/scrollable";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { useIsSmallScreen } from "@/hooks/use-is-small-screen";
import { cn } from "@/lib/utils";

interface ResponsiveSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: React.ReactNode;
  description?: React.ReactNode;
  headerTop?: React.ReactNode;
  headerRight?: React.ReactNode;
  headerBottom?: React.ReactNode;
  size?: DialogSize;
  footer?: React.ReactNode;
  viewportRef?: React.Ref<HTMLDivElement>;
  className?: string;
  children: React.ReactNode;
}

export function ResponsiveSheet({
  open,
  onOpenChange,
  title,
  description,
  headerTop,
  headerRight,
  headerBottom,
  size = "lg",
  footer,
  viewportRef,
  className,
  children,
}: ResponsiveSheetProps): React.JSX.Element {
  const isSmallScreen = useIsSmallScreen();

  const closeActions = (
    <div className="flex shrink-0 items-center gap-1">
      {headerRight}
      <DialogClose className="flex size-8 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground">
        <X className="size-4" />
        <span className="sr-only">Tutup</span>
      </DialogClose>
    </div>
  );

  const mobileHeader = (
    <SheetHeader className="shrink-0 gap-1 border-b border-border px-4 pt-2.5 pb-3 text-left">
      <div
        className={cn(
          "flex justify-between gap-2",
          headerTop ? "items-start" : "items-center"
        )}
      >
        {headerTop ? (
          <div className="min-w-0 flex-1 space-y-0.5">
            {headerTop}
            <SheetTitle className="truncate text-base font-bold leading-snug text-foreground">
              {title}
            </SheetTitle>
          </div>
        ) : (
          <SheetTitle className="min-w-0 flex-1 truncate text-base font-bold leading-snug text-foreground">
            {title}
          </SheetTitle>
        )}
        {closeActions}
      </div>
      {description ? (
        <SheetDescription className="text-xs">{description}</SheetDescription>
      ) : null}
      {headerBottom}
    </SheetHeader>
  );

  if (isSmallScreen) {
    return (
      <Sheet open={open} onOpenChange={onOpenChange}>
        <SheetContent
          side="bottom"
          showCloseButton={false}
          className={cn(
            "flex max-h-[92vh] flex-col gap-0 rounded-t-3xl p-0",
            className
          )}
        >
          <div className="mx-auto mt-2.5 h-1.5 w-10 shrink-0 rounded-full bg-muted-foreground/30" />
          {mobileHeader}
          <Scrollable
            viewportRef={viewportRef}
            className="min-h-0 flex-1 px-4 py-3"
          >
            {children}
          </Scrollable>
          {footer}
        </SheetContent>
      </Sheet>
    );
  }

  return (
    <BaseDialog
      open={open}
      onOpenChange={onOpenChange}
      size={size}
      headerRight={headerRight}
      headerBottom={headerBottom}
      className={className}
      footer={footer}
      viewportRef={viewportRef}
      title={
        headerTop ? (
          <div className="flex flex-col items-start gap-1">
            {headerTop}
            <span>{title}</span>
          </div>
        ) : (
          title
        )
      }
      description={description}
    >
      <div className="py-1">{children}</div>
    </BaseDialog>
  );
}
