"use client";

import { useQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import type { OptionItem } from "@/components/ui/input-option";
import { fetchMonthSchedulesAction } from "@/features/schedules/actions/schedules.actions";
import type { CalendarViewMode } from "@/features/schedules/components/schedule-toolbar";
import {
  deriveVehicleTypesFromVehicles,
  groupSchedulesByDate,
} from "@/features/schedules/utils/schedule-helpers";
import { useUrlFilters } from "@/hooks/use-url-filters";
import { queryKeys } from "@/lib/query-keys";
import { useAuth } from "@/providers/auth-provider";
import type { Schedule, ScheduleStatus, Vehicle } from "@/types/domain.types";
import { buildMonthGrid, todayJakarta, type CalendarGridDay } from "@/utils/date";

interface UseScheduleCalendarParams {
  initialYm: string;
  initialVehicleId: string;
  initialSchedules: Schedule[];
  vehicles: Vehicle[];
}

export interface UseScheduleCalendarResult {
  ym: string;
  selectedVehicleId: string;
  numericVehicleId: number | null;
  selectedTypeId: string;
  setSelectedTypeId: (val: string) => void;
  selectedStatus: string;
  setSelectedStatus: (val: string) => void;
  viewMode: CalendarViewMode;
  setViewMode: (mode: CalendarViewMode) => void;
  selectedDateYmd: string;
  setSelectedDateYmd: (ymd: string) => void;
  formOpen: boolean;
  setFormOpen: (open: boolean) => void;
  detailOpen: boolean;
  setDetailOpen: (open: boolean) => void;
  activeSchedule: Schedule | null;
  modalVehicleId: number | null;
  modalDateYmd: string;
  canCreate: boolean;
  canUpdate: boolean;
  isLoading: boolean;
  isFetching: boolean;
  isError: boolean;
  errorMessage?: string;
  refetch: () => void;
  activeVehicles: Vehicle[];
  visibleSchedules: Schedule[];
  schedulesByDate: Record<string, Schedule[]>;
  days: CalendarGridDay[];
  vehicleOptions: OptionItem[];
  typeOptions: OptionItem[];
  hasActiveFilters: boolean;
  handleMonthChange: (nextYm: string) => void;
  handleVehicleChange: (nextId: string) => void;
  handleResetFilters: () => void;
  handleOpenSchedule: (schedule: Schedule) => void;
  handleOpenCreate: (vehicleId: number | null, ymd: string) => void;
}

function buildVehicleOptions(vehicles: Vehicle[]): OptionItem[] {
  return [
    { value: "", label: "Semua Kendaraan" },
    ...vehicles.map((v) => ({
      value: String(v.id),
      label: v.name,
      description: v.plate_number,
    })),
  ];
}

function buildTypeOptions(vehicles: Vehicle[]): OptionItem[] {
  return [
    { value: "", label: "Semua Tipe Armada" },
    ...deriveVehicleTypesFromVehicles(vehicles).map((t) => ({
      value: String(t.id),
      label: t.name,
    })),
  ];
}

export function useScheduleCalendar({
  initialYm,
  initialVehicleId,
  initialSchedules,
  vehicles,
}: UseScheduleCalendarParams): UseScheduleCalendarResult {
  const { can } = useAuth();
  const { updateFilters } = useUrlFilters();

  const [ym, setYm] = useState(initialYm);
  const [selectedVehicleId, setSelectedVehicleId] = useState(initialVehicleId);
  const [selectedTypeId, setSelectedTypeId] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("");
  const [viewMode, setViewMode] = useState<CalendarViewMode>("month");
  const [selectedDateYmd, setSelectedDateYmd] = useState(() => {
    const today = todayJakarta();
    return today.startsWith(initialYm) ? today : `${initialYm}-01`;
  });

  const [formOpen, setFormOpen] = useState(false);
  const [detailOpen, setDetailOpen] = useState(false);
  const [activeSchedule, setActiveSchedule] = useState<Schedule | null>(null);
  const [modalVehicleId, setModalVehicleId] = useState<number | null>(null);
  const [modalDateYmd, setModalDateYmd] = useState(todayJakarta());

  const canCreate = can("bookings.create");
  const canUpdate = can("bookings.update");
  const numericVehicleId = selectedVehicleId ? Number(selectedVehicleId) : null;

  const query = useQuery({
    queryKey: queryKeys.schedules.month(ym, numericVehicleId, selectedStatus),
    queryFn: async () => {
      const res = await fetchMonthSchedulesAction({
        ym,
        vehicleId: numericVehicleId,
        status: (selectedStatus as ScheduleStatus | "") || "",
      });
      if (!res.success) throw new Error(res.message);
      return res.data;
    },
    initialData:
      ym === initialYm &&
      selectedVehicleId === initialVehicleId &&
      selectedStatus === ""
        ? initialSchedules
        : undefined,
  });

  const activeVehicles = useMemo(
    () =>
      vehicles.filter((v) => {
        if (v.status !== "active") return false;
        if (selectedVehicleId && String(v.id) !== selectedVehicleId) return false;
        return !selectedTypeId || String(v.vehicle_type_id) === selectedTypeId;
      }),
    [vehicles, selectedVehicleId, selectedTypeId]
  );

  const visibleSchedules = useMemo(() => {
    const list = query.data ?? [];
    if (!selectedTypeId) return list;
    return list.filter(
      (item) => String(item.vehicle?.vehicle_type_id ?? "") === selectedTypeId
    );
  }, [query.data, selectedTypeId]);

  const schedulesByDate = useMemo(
    () => groupSchedulesByDate(visibleSchedules),
    [visibleSchedules]
  );
  const days = useMemo(() => buildMonthGrid(ym), [ym]);

  const vehicleOptions = useMemo(() => buildVehicleOptions(vehicles), [vehicles]);
  const typeOptions = useMemo(() => buildTypeOptions(vehicles), [vehicles]);

  const handleMonthChange = (nextYm: string): void => {
    setYm(nextYm);
    const today = todayJakarta();
    setSelectedDateYmd(today.startsWith(nextYm) ? today : `${nextYm}-01`);
    updateFilters({ month: nextYm }, { resetPage: false });
  };

  const handleVehicleChange = (nextId: string): void => {
    setSelectedVehicleId(nextId);
    updateFilters({ vehicle_id: nextId || null }, { resetPage: false });
  };

  const handleResetFilters = (): void => {
    setSelectedVehicleId("");
    setSelectedTypeId("");
    setSelectedStatus("");
    updateFilters({ vehicle_id: null }, { resetPage: false });
  };

  const handleOpenSchedule = (schedule: Schedule): void => {
    setActiveSchedule(schedule);
    setModalVehicleId(schedule.vehicle_id);
    setModalDateYmd(schedule.schedule_date.slice(0, 10));
    setDetailOpen(true);
  };

  const handleOpenCreate = (vehicleId: number | null, ymd: string): void => {
    setActiveSchedule(null);
    setModalVehicleId(vehicleId ?? numericVehicleId);
    setModalDateYmd(ymd);
    if (canCreate) setFormOpen(true);
    else if (vehicleId) setDetailOpen(true);
  };

  return {
    ym,
    selectedVehicleId,
    numericVehicleId,
    selectedTypeId,
    setSelectedTypeId,
    selectedStatus,
    setSelectedStatus,
    viewMode,
    setViewMode,
    selectedDateYmd,
    setSelectedDateYmd,
    formOpen,
    setFormOpen,
    detailOpen,
    setDetailOpen,
    activeSchedule,
    modalVehicleId,
    modalDateYmd,
    canCreate,
    canUpdate,
    isLoading: query.isLoading,
    isFetching: query.isFetching,
    isError: query.isError,
    errorMessage: query.error?.message,
    refetch: () => {
      void query.refetch();
    },
    activeVehicles,
    visibleSchedules,
    schedulesByDate,
    days,
    vehicleOptions,
    typeOptions,
    hasActiveFilters: Boolean(
      selectedVehicleId || selectedTypeId || selectedStatus
    ),
    handleMonthChange,
    handleVehicleChange,
    handleResetFilters,
    handleOpenSchedule,
    handleOpenCreate,
  };
}
