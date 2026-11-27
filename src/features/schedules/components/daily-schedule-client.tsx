"use client";

import { useQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { EmptyState } from "@/components/feedback/empty-state";
import { ErrorState } from "@/components/feedback/error-state";
import type { OptionItem } from "@/components/ui/input-option";
import { fetchDailySchedulesAction } from "@/features/schedules/actions/schedules.actions";
import { DailyScheduleTable } from "@/features/schedules/components/daily-schedule-table";
import { DailyScheduleToolbar } from "@/features/schedules/components/daily-schedule-toolbar";
import { DailySummaryStrip } from "@/features/schedules/components/daily-summary-strip";
import { DailyVehicleCard } from "@/features/schedules/components/daily-vehicle-card";
import { ScheduleDetailSheet } from "@/features/schedules/components/schedule-detail-sheet";
import { ScheduleFormModal } from "@/features/schedules/components/schedule-form-modal";
import { deriveVehicleTypesFromVehicles } from "@/features/schedules/utils/schedule-helpers";
import { useUrlFilters } from "@/hooks/use-url-filters";
import { queryKeys } from "@/lib/query-keys";
import { useAuth } from "@/providers/auth-provider";
import type {
  Crew,
  DailyScheduleItem,
  DailyScheduleMeta,
  Schedule,
  Vehicle,
} from "@/types/domain.types";

interface DailyScheduleClientProps {
  initialDate: string;
  initialData: { data: DailyScheduleItem[]; meta: DailyScheduleMeta };
  drivers: Crew[];
  kondekturs: Crew[];
}

function filterDailyItems(
  items: DailyScheduleItem[],
  statusFilter: string,
  typeFilter: string,
  search: string
): DailyScheduleItem[] {
  const q = search.trim().toLowerCase();
  return items.filter((item) => {
    if (statusFilter && item.status !== statusFilter) return false;
    if (typeFilter && String(item.vehicle.vehicle_type_id) !== typeFilter) {
      return false;
    }
    if (!q) return true;
    return (
      item.vehicle.code.toLowerCase().includes(q) ||
      item.vehicle.plate_number.toLowerCase().includes(q) ||
      item.vehicle.name.toLowerCase().includes(q)
    );
  });
}

export function DailyScheduleClient({
  initialDate,
  initialData,
  drivers,
  kondekturs,
}: DailyScheduleClientProps): React.JSX.Element {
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

  const canCreate = can("schedules.create");
  const canUpdate = can("schedules.update");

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
  const meta: DailyScheduleMeta = query.data?.meta ?? {
    date,
    total: 0,
    ready: 0,
    recorded: 0,
  };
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
    () => filterDailyItems(items, statusFilter, typeFilter, search),
    [items, statusFilter, typeFilter, search]
  );

  const handleItemClick = (item: DailyScheduleItem): void => {
    setSelectedSchedule(item.schedule);
    setSelectedVehicle(item.vehicle);
    if (item.schedule ? canUpdate : canCreate) setFormOpen(true);
    else setDetailOpen(true);
  };

  return (
    <div className="space-y-4">
      <DailyScheduleToolbar
        date={date}
        onDateChange={(nextDate) => {
          if (!nextDate) return;
          setDate(nextDate);
          updateFilters({ date: nextDate }, { resetPage: false });
        }}
        search={search}
        onSearchChange={setSearch}
        statusFilter={statusFilter}
        onStatusChange={setStatusFilter}
        typeFilter={typeFilter}
        onTypeChange={setTypeFilter}
        typeOptions={typeOptions}
      />

      {query.isError ? (
        <ErrorState
          message={query.error.message}
          onRetry={() => {
            void query.refetch();
          }}
        />
      ) : (
        <>
          <DailySummaryStrip meta={meta} items={items} />
          <div className="space-y-3 md:hidden">
            {filteredItems.length === 0 ? (
              <EmptyState
                title="Tidak ada kendaraan"
                description="Tidak ada unit armada yang sesuai dengan filter."
              />
            ) : (
              filteredItems.map((item) => (
                <DailyVehicleCard
                  key={item.vehicle.id}
                  item={item}
                  onClick={() => {
                    handleItemClick(item);
                  }}
                />
              ))
            )}
          </div>
          <div className="hidden md:block">
            <DailyScheduleTable
              items={filteredItems}
              onSelect={handleItemClick}
            />
          </div>
        </>
      )}

      <ScheduleFormModal
        open={formOpen}
        onOpenChange={setFormOpen}
        schedule={selectedSchedule}
        defaultVehicleId={selectedVehicle?.id ?? null}
        defaultDate={date}
        lockVehicle
        vehicles={allVehicles}
        drivers={drivers}
        kondekturs={kondekturs}
      />
      <ScheduleDetailSheet
        open={detailOpen}
        onOpenChange={setDetailOpen}
        schedule={selectedSchedule}
        vehicle={selectedVehicle}
        dateYmd={date}
        canEdit={canUpdate}
        onRequestEdit={() => {
          setFormOpen(true);
        }}
      />
    </div>
  );
}
