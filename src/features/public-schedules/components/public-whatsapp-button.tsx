"use client";

import { MessageCircle } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface PublicWhatsAppButtonProps {
  href: string | null;
  label?: string;
  size?: "sm" | "default";
  className?: string;
}

export function PublicWhatsAppButton({
  href,
  label = "WhatsApp",
  size = "sm",
  className,
}: PublicWhatsAppButtonProps): React.JSX.Element {
  const baseClass = cn(
    "gap-1.5 rounded-xl font-semibold shadow-2xs",
    href
      ? "bg-emerald-600 text-white hover:bg-emerald-700 dark:bg-emerald-600 dark:hover:bg-emerald-500"
      : "border border-border bg-muted text-muted-foreground opacity-70",
    size === "sm" ? "h-9 px-3 text-xs sm:h-8 sm:rounded-lg sm:text-[11px]" : "h-10 px-4 text-xs",
    className
  );

  if (!href) {
    return (
      <Button
        type="button"
        variant="outline"
        size={size === "sm" ? "sm" : "default"}
        disabled
        title="Nomor WhatsApp perusahaan belum diatur"
        className={baseClass}
      >
        <MessageCircle className="size-3.5 shrink-0" />
        <span>{label}</span>
      </Button>
    );
  }

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`${label} via WhatsApp`}
      className={cn(
        buttonVariants({ size: size === "sm" ? "sm" : "default" }),
        baseClass
      )}
    >
      <MessageCircle className="size-3.5 shrink-0" />
      <span>{label}</span>
    </a>
  );
}
