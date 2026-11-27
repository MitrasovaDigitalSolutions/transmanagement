"use client";

import { StatusBadge } from "@/components/ui/status-badge";
import type { ScheduleStatus } from "@/types/domain.types";

interface ScheduleStatusBadgeProps {
  status: ScheduleStatus;
  className?: string;
}

export function ScheduleStatusBadge({
  status,
  className,
}: ScheduleStatusBadgeProps): React.JSX.Element {
  return <StatusBadge status={status} className={className} />;
}
