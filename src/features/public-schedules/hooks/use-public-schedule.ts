"use client";

import { useQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import type { OptionItem } from "@/components/ui/input-option";
import { useEmbedAutoResize } from "@/features/public-schedules/hooks/use-embed-auto-resize";
import {
  computeRangeAvailability,
  filterVehiclesBySelection,
  groupBusySchedulesByDate,
  type UnavailableVehicleEntry,
} from "@/features/public-schedules/utils/public-schedule-helpers";
import {
  buildPublicQueryString,
  buildPublicVehicleOptions,
  fetchPublicSchedulesClient,
  getMonthGridDays,
  type PublicUrlState,
  type PublicViewTab,
  resolvePublicFetchWindow,
  syncPublicBrowserUrl,
} from "@/features/public-schedules/utils/public-schedule-url";
import { queryKeys } from "@/lib/query-keys";
import type {
  PublicScheduleItem,
  PublicScheduleMeta,
  PublicVehicle,
} from "@/types/domain.types";
import { type CalendarGridDay, todayJakarta } from "@/utils/date";

export type { PublicViewTab };

export interface UsePublicScheduleParams {
  initialTab: PublicViewTab;
  initialFrom: string;
  initialTo: string;
  initialYm: string;
  initialVehicleId: string;
  initialVehicles: PublicVehicle[];
  initialSchedules: {
    data: PublicScheduleItem[];
    meta: PublicScheduleMeta;
  } | null;
  isEmbed: boolean;
}

export interface UsePublicScheduleResult {
  tab: PublicViewTab;
  from: string;
  to: string;
  submittedRange: { from: string; to: string } | null;
  ym: string;
  selectedDateYmd: string;
  setSelectedDateYmd: (ymd: string) => void;
  vehicleId: string;
  numericVehicleId: number | null;
  vehicleOptions: OptionItem[];
  allVehicles: PublicVehicle[];
  filteredVehicles: PublicVehicle[];
  availability: {
    available: PublicVehicle[];
    unavailable: UnavailableVehicleEntry[];
    totalDays: number;
  } | null;
  busyByDate: Record<string, PublicScheduleItem[]>;
  days: CalendarGridDay[];
  todayYmd: string;
  showCrew: boolean;
  hasActiveFilters: boolean;
  isLoading: boolean;
  isFetching: boolean;
  isError: boolean;
  errorMessage?: string;
  fullViewUrl: string;
  refetch: () => void;
  handleTabChange: (nextTab: PublicViewTab) => void;
  handleRangeChange: (nextFrom: string, nextTo: string) => void;
  handleSubmitSearch: () => void;
  handleMonthChange: (nextYm: string) => void;
  handleVehicleChange: (nextVehicle: string) => void;
  handleResetFilters: () => void;
  handleInspectCalendar: (targetVehicleId: number) => void;
  handleCheckRangeFromDate: (ymd: string) => void;
}

export function usePublicSchedule(
  props: UsePublicScheduleParams
): UsePublicScheduleResult {
  const { initialTab, initialFrom, initialTo, initialYm, initialVehicles } = props;
  useEmbedAutoResize(props.isEmbed);

  const todayYmd = todayJakarta();
  const [tab, setTab] = useState<PublicViewTab>(initialTab);
  const [from, setFrom] = useState(initialFrom);
  const [to, setTo] = useState(initialTo);
  const [submittedRange, setSubmittedRange] = useState<{ from: string; to: string } | null>(
    () => (initialFrom ? { from: initialFrom, to: initialTo || initialFrom } : null)
  );
  const [ym, setYm] = useState(initialYm);
  const [selectedDateYmd, setSelectedDateYmd] = useState(() =>
    todayYmd.startsWith(initialYm) ? todayYmd : `${initialYm}-01`
  );
  const [availabilityVehicleId, setAvailabilityVehicleId] = useState(
    initialTab === "availability" ? props.initialVehicleId : ""
  );
  const [calendarVehicleId, setCalendarVehicleId] = useState(
    initialTab === "calendar" ? props.initialVehicleId : ""
  );
  const vehicleId = tab === "calendar" ? calendarVehicleId : availabilityVehicleId;

  const fetchWindow = useMemo(
    () => resolvePublicFetchWindow(tab, ym, submittedRange),
    [tab, ym, submittedRange]
  );
  let isInitialMatch = false;
  if (props.initialSchedules && tab === initialTab) {
    if (tab === "calendar") {
      isInitialMatch = ym === initialYm;
    } else if (tab === "availability") {
      isInitialMatch =
        submittedRange?.from === initialFrom &&
        submittedRange.to === (initialTo || initialFrom);
    }
  }

  const query = useQuery({
    queryKey: queryKeys.publicSchedules.list(fetchWindow ?? { idle: "1" }),
    queryFn: () => fetchPublicSchedulesClient(fetchWindow ?? {}),
    enabled: fetchWindow !== null,
    initialData: isInitialMatch && props.initialSchedules ? props.initialSchedules : undefined,
    staleTime: 30_000,
  });

  const vehicleOptions = useMemo(() => buildPublicVehicleOptions(initialVehicles), [initialVehicles]);
  const availabilityVehicles = useMemo(
    () => filterVehiclesBySelection(initialVehicles, availabilityVehicleId),
    [initialVehicles, availabilityVehicleId]
  );
  const filteredVehicles = useMemo(
    () => filterVehiclesBySelection(initialVehicles, vehicleId),
    [initialVehicles, vehicleId]
  );
  const schedules = useMemo(() => query.data?.data ?? [], [query.data]);
  const availability = useMemo(
    () => (submittedRange ? computeRangeAvailability(availabilityVehicles, schedules, submittedRange.from, submittedRange.to) : null),
    [availabilityVehicles, schedules, submittedRange]
  );
  const busyByDate = useMemo(() => groupBusySchedulesByDate(schedules), [schedules]);
  const days = useMemo(() => getMonthGridDays(ym), [ym]);

  const urlState: PublicUrlState = { tab, from: submittedRange?.from ?? "", to: submittedRange?.to ?? "", ym, vehicleId };
  const sync = (overrides: Partial<PublicUrlState>): void => {
    if (!props.isEmbed) syncPublicBrowserUrl({ ...urlState, ...overrides });
  };

  return {
    tab,
    from,
    to,
    submittedRange,
    ym,
    selectedDateYmd,
    setSelectedDateYmd,
    vehicleId,
    numericVehicleId: vehicleId ? Number(vehicleId) : null,
    vehicleOptions,
    allVehicles: initialVehicles,
    filteredVehicles,
    availability,
    busyByDate,
    days,
    todayYmd,
    showCrew: query.data?.meta.show_crew ?? false,
    hasActiveFilters:
      tab === "calendar" ? Boolean(calendarVehicleId) : Boolean(availabilityVehicleId || from || to),
    isLoading: query.isLoading,
    isFetching: query.isFetching,
    isError: query.isError,
    errorMessage: query.error?.message,
    fullViewUrl: `/jadwal?${buildPublicQueryString(urlState)}`,
    refetch: () => { void query.refetch(); },
    handleTabChange: (nextTab) => {
      setTab(nextTab);
      sync({ tab: nextTab, vehicleId: nextTab === "calendar" ? calendarVehicleId : availabilityVehicleId });
    },
    handleRangeChange: (f, t) => {
      setFrom(f);
      setTo(f ? t : "");
      if (!f) { setSubmittedRange(null); sync({ from: "", to: "" }); }
    },
    handleSubmitSearch: () => {
      if (!from) return;
      const effectiveTo = to && to >= from ? to : from;
      setTo(effectiveTo);
      setSubmittedRange({ from, to: effectiveTo });
      sync({ from, to: effectiveTo });
    },
    handleMonthChange: (nextYm) => {
      setYm(nextYm);
      setSelectedDateYmd(todayYmd.startsWith(nextYm) ? todayYmd : `${nextYm}-01`);
      sync({ ym: nextYm });
    },
    handleVehicleChange: (v) => {
      if (tab === "calendar") setCalendarVehicleId(v);
      else setAvailabilityVehicleId(v);
      sync({ vehicleId: v });
    },
    handleResetFilters: () => {
      if (tab === "calendar") { setCalendarVehicleId(""); sync({ vehicleId: "" }); return; }
      setFrom(""); setTo(""); setSubmittedRange(null); setAvailabilityVehicleId("");
      sync({ from: "", to: "", vehicleId: "" });
    },
    handleInspectCalendar: (id) => {
      const v = String(id);
      let anchor = todayYmd;
      if (submittedRange?.from) anchor = submittedRange.from;
      else if (from) anchor = from;
      const nextYm = anchor.slice(0, 7);
      setCalendarVehicleId(v); setYm(nextYm); setSelectedDateYmd(anchor); setTab("calendar");
      sync({ tab: "calendar", ym: nextYm, vehicleId: v });
    },
    handleCheckRangeFromDate: (ymd) => {
      setFrom(ymd); setTo(ymd); setSubmittedRange({ from: ymd, to: ymd }); setTab("availability");
      sync({ tab: "availability", from: ymd, to: ymd, vehicleId: availabilityVehicleId });
    },
  };
}
