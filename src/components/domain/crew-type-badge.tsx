"use client";

import { StatusBadge } from "@/components/ui/status-badge";
import type { CrewType } from "@/types/domain.types";

interface CrewTypeBadgeProps {
  type: CrewType;
  className?: string;
}

export function CrewTypeBadge({
  type,
  className,
}: CrewTypeBadgeProps): React.JSX.Element {
  return <StatusBadge status={type} showDot={false} className={className} />;
}
