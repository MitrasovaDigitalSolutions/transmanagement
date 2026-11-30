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
  buildPublicTypeOptions,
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
  initialTypeId: string;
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
  typeId: string;
  typeOptions: OptionItem[];
  vehicleOptions: OptionItem[];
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
  handleTypeChange: (nextType: string) => void;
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
  const [vehicleId, setVehicleId] = useState(props.initialVehicleId);
  const [typeId, setTypeId] = useState(props.initialTypeId);

  const fetchWindow = useMemo(
    () => resolvePublicFetchWindow(tab, ym, submittedRange),
    [tab, ym, submittedRange]
  );
  const isInitialMatch =
    Boolean(props.initialSchedules) &&
    tab === initialTab &&
    (tab === "calendar"
      ? ym === initialYm
      : submittedRange?.from === initialFrom && submittedRange.to === (initialTo || initialFrom));

  const query = useQuery({
    queryKey: queryKeys.publicSchedules.list(fetchWindow ?? { idle: "1" }),
    queryFn: () => fetchPublicSchedulesClient(fetchWindow ?? {}),
    enabled: fetchWindow !== null,
    initialData: isInitialMatch && props.initialSchedules ? props.initialSchedules : undefined,
    staleTime: 30_000,
  });

  const typeOptions = useMemo(() => buildPublicTypeOptions(initialVehicles), [initialVehicles]);
  const filteredByType = useMemo(
    () => filterVehiclesBySelection(initialVehicles, typeId, ""),
    [initialVehicles, typeId]
  );
  const vehicleOptions = useMemo(() => buildPublicVehicleOptions(filteredByType), [filteredByType]);
  const filteredVehicles = useMemo(
    () => filterVehiclesBySelection(initialVehicles, typeId, vehicleId),
    [initialVehicles, typeId, vehicleId]
  );
  const schedules = useMemo(() => query.data?.data ?? [], [query.data]);
  const availability = useMemo(
    () => (submittedRange ? computeRangeAvailability(filteredVehicles, schedules, submittedRange.from, submittedRange.to) : null),
    [filteredVehicles, schedules, submittedRange]
  );
  const busyByDate = useMemo(() => groupBusySchedulesByDate(schedules), [schedules]);
  const days = useMemo(() => getMonthGridDays(ym), [ym]);

  const urlState: PublicUrlState = { tab, from: submittedRange?.from ?? "", to: submittedRange?.to ?? "", ym, vehicleId, typeId };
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
    typeId,
    typeOptions,
    vehicleOptions,
    filteredVehicles,
    availability,
    busyByDate,
    days,
    todayYmd,
    showCrew: query.data?.meta.show_crew ?? false,
    hasActiveFilters: Boolean(typeId || vehicleId || from || to),
    isLoading: query.isLoading,
    isFetching: query.isFetching,
    isError: query.isError,
    errorMessage: query.error?.message,
    fullViewUrl: `/jadwal?${buildPublicQueryString(urlState)}`,
    refetch: () => { void query.refetch(); },
    handleTabChange: (nextTab) => { setTab(nextTab); sync({ tab: nextTab }); },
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
    handleTypeChange: (t) => { setTypeId(t); setVehicleId(""); sync({ typeId: t, vehicleId: "" }); },
    handleVehicleChange: (v) => { setVehicleId(v); sync({ vehicleId: v }); },
    handleResetFilters: () => {
      setFrom(""); setTo(""); setSubmittedRange(null); setTypeId(""); setVehicleId("");
      sync({ from: "", to: "", typeId: "", vehicleId: "" });
    },
    handleInspectCalendar: (id) => {
      const v = String(id);
      let anchor = todayYmd;
      if (submittedRange?.from) anchor = submittedRange.from;
      else if (from) anchor = from;
      const nextYm = anchor.slice(0, 7);
      setVehicleId(v); setYm(nextYm); setSelectedDateYmd(anchor); setTab("calendar");
      sync({ tab: "calendar", ym: nextYm, vehicleId: v });
    },
    handleCheckRangeFromDate: (ymd) => {
      setFrom(ymd); setTo(ymd); setSubmittedRange({ from: ymd, to: ymd }); setTab("availability");
      sync({ tab: "availability", from: ymd, to: ymd });
    },
  };
}
