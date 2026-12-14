import type * as React from "react";
import { DailyScheduleSkeleton } from "@/features/schedules/components/daily-schedule-skeleton";

export default function DailySchedulesLoading(): React.JSX.Element {
  return <DailyScheduleSkeleton showToolbar />;
}
