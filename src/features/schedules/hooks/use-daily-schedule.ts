"use client";

import { useQuery } from "@tanstack/react-query";
import { useCallback, useEffect, useMemo, useState } from "react";
import type { OptionItem } from "@/components/ui/input-option";
import { fetchDailySchedulesAction } from "@/features/schedules/actions/schedules.actions";
import { deriveVehicleTypesFromVehicles } from "@/features/schedules/utils/schedule-helpers";
import {
  matchesDailySearch,
  partitionDailyItems,
} from "@/features/schedules/utils/schedule-sorting";
import { useUrlFilters } from "@/hooks/use-url-filters";
import { queryKeys } from "@/lib/query-keys";
import { useAuth } from "@/providers/auth-provider";
import type {
  DailyScheduleItem,
  DailyScheduleMeta,
  Schedule,
  Vehicle,
} from "@/types/domain.types";
import { shiftDateOnly, todayJakarta } from "@/utils/date";

interface UseDailyScheduleParams {
  initialDate: string;
  initialData: { data: DailyScheduleItem[]; meta: DailyScheduleMeta };
}

export interface UseDailyScheduleResult {
  date: string;
  search: string;
  setSearch: (val: string) => void;
  statusFilter: string;
  setStatusFilter: (val: string) => void;
  typeFilter: string;
  setTypeFilter: (val: string) => void;
  formOpen: boolean;
  setFormOpen: (open: boolean) => void;
  detailOpen: boolean;
  setDetailOpen: (open: boolean) => void;
  selectedSchedule: Schedule | null;
  selectedVehicle: Vehicle | null;
  canCreate: boolean;
  canUpdate: boolean;
  isLoading: boolean;
  isFetching: boolean;
  isError: boolean;
  errorMessage?: string;
  refetch: () => void;
  allVehicles: Vehicle[];
  typeOptions: OptionItem[];
  filteredItems: DailyScheduleItem[];
  active: DailyScheduleItem[];
  ready: DailyScheduleItem[];
  hasActiveFilters: boolean;
  handleDateChange: (nextDate: string) => void;
  handleResetFilters: () => void;
  handleItemClick: (item: DailyScheduleItem) => void;
  handleQuickCreate: () => void;
}

function isEditableTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  return (
    tag === "INPUT" ||
    tag === "TEXTAREA" ||
    tag === "SELECT" ||
    target.isContentEditable
  );
}

export function useDailySchedule({
  initialDate,
  initialData,
}: UseDailyScheduleParams): UseDailyScheduleResult {
  const { can } = useAuth();
  const { updateFilters } = useUrlFilters();

  const [date, setDate] = useState(initialDate);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [typeFilter, setTypeFilter] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [detailOpen, setDetailOpen] = useState(false);
  const [selectedSchedule, setSelectedSchedule] = useState<Schedule | null>(null);
  const [selectedVehicle, setSelectedVehicle] = useState<Vehicle | null>(null);

  const canCreate = can("bookings.create");
  const canUpdate = can("bookings.update");

  const handleDateChange = useCallback(
    (nextDate: string): void => {
      if (!nextDate) return;
      setDate(nextDate);
      updateFilters({ date: nextDate }, { resetPage: false });
    },
    [updateFilters]
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent): void => {
      if (formOpen || detailOpen || e.metaKey || e.ctrlKey || e.altKey) return;
      if (isEditableTarget(e.target)) return;
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        handleDateChange(shiftDateOnly(date, -1));
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        handleDateChange(shiftDateOnly(date, 1));
      } else if (e.key === "t" || e.key === "T") {
        e.preventDefault();
        handleDateChange(todayJakarta());
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [date, detailOpen, formOpen, handleDateChange]);

  const query = useQuery({
    queryKey: queryKeys.schedules.daily(date),
    queryFn: async () => {
      const res = await fetchDailySchedulesAction(date);
      if (!res.success) throw new Error(res.message);
      return res.data;
    },
    initialData: date === initialDate ? initialData : undefined,
  });

  const items = useMemo(() => query.data?.data ?? [], [query.data]);
  const allVehicles = useMemo(() => items.map((i) => i.vehicle), [items]);
  const typeOptions = useMemo<OptionItem[]>(
    () => [
      { value: "", label: "Semua Tipe" },
      ...deriveVehicleTypesFromVehicles(allVehicles).map((t) => ({
        value: String(t.id),
        label: t.name,
      })),
    ],
    [allVehicles]
  );

  const filteredItems = useMemo(
    () =>
      items.filter((item) => {
        if (statusFilter && item.status !== statusFilter) return false;
        if (typeFilter && String(item.vehicle.vehicle_type_id) !== typeFilter) {
          return false;
        }
        return matchesDailySearch(item, search);
      }),
    [items, statusFilter, typeFilter, search]
  );

  const { active, ready } = useMemo(
    () => partitionDailyItems(filteredItems),
    [filteredItems]
  );

  const handleResetFilters = (): void => {
    setSearch("");
    setStatusFilter("");
    setTypeFilter("");
  };

  const handleItemClick = (item: DailyScheduleItem): void => {
    setSelectedSchedule(item.schedule);
    setSelectedVehicle(item.vehicle);
    if (item.schedule) {
      setDetailOpen(true);
    } else if (canCreate) {
      setFormOpen(true);
    } else {
      setDetailOpen(true);
    }
  };

  const handleQuickCreate = (): void => {
    setSelectedSchedule(null);
    setSelectedVehicle(null);
    setFormOpen(true);
  };

  return {
    date,
    search,
    setSearch,
    statusFilter,
    setStatusFilter,
    typeFilter,
    setTypeFilter,
    formOpen,
    setFormOpen,
    detailOpen,
    setDetailOpen,
    selectedSchedule,
    selectedVehicle,
    canCreate,
    canUpdate,
    isLoading: query.isLoading,
    isFetching: query.isFetching,
    isError: query.isError,
    errorMessage: query.error?.message,
    refetch: () => {
      void query.refetch();
    },
    allVehicles,
    typeOptions,
    filteredItems,
    active,
    ready,
    hasActiveFilters: Boolean(search.trim() || statusFilter || typeFilter),
    handleDateChange,
    handleResetFilters,
    handleItemClick,
    handleQuickCreate,
  };
}
