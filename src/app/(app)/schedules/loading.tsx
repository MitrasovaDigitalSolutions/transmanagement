import type * as React from "react";
import { ScheduleCalendarSkeleton } from "@/features/schedules/components/schedule-calendar-skeleton";

export default function SchedulesLoading(): React.JSX.Element {
  return <ScheduleCalendarSkeleton showToolbar />;
}
