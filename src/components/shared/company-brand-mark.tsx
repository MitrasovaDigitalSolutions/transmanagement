"use client";

import { Bus } from "lucide-react";
import { SmartImage } from "@/components/shared/smart-image";
import { cn } from "@/lib/utils";
import { resolveMediaUrl } from "@/utils/media";

interface CompanyBrandMarkProps {
  name?: string | null;
  logoUrl?: string | null;
  size?: "sm" | "md" | "lg";
  fallbackTone?: "solid" | "soft";
  className?: string;
}

const SIZE_MAP: Record<
  NonNullable<CompanyBrandMarkProps["size"]>,
  { box: string; icon: string }
> = {
  sm: { box: "size-8 rounded-lg", icon: "size-4" },
  md: { box: "size-10 rounded-xl", icon: "size-5" },
  lg: { box: "size-12 rounded-2xl", icon: "size-6" },
};

export function CompanyBrandMark({
  name,
  logoUrl,
  size = "sm",
  fallbackTone = "solid",
  className,
}: CompanyBrandMarkProps): React.JSX.Element {
  const resolvedLogo = resolveMediaUrl(logoUrl);
  const styles = SIZE_MAP[size];
  const fallbackClass =
    fallbackTone === "soft"
      ? "bg-primary/10 text-primary"
      : "bg-primary text-primary-foreground shadow-2xs";

  if (resolvedLogo) {
    return (
      <span
        className={cn(
          "relative flex shrink-0 items-center justify-center overflow-hidden border border-border bg-card shadow-2xs",
          styles.box,
          className
        )}
      >
        <SmartImage
          src={resolvedLogo}
          alt={name?.trim() ? `Logo ${name.trim()}` : "Logo perusahaan"}
          fill
          sizes="64px"
          className="object-contain p-0.5"
          fallback={<Bus className={cn(styles.icon, "text-primary")} />}
        />
      </span>
    );
  }

  return (
    <span
      className={cn(
        "flex shrink-0 items-center justify-center",
        styles.box,
        fallbackClass,
        className
      )}
    >
      <Bus className={styles.icon} />
    </span>
  );
}
