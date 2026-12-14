"use client";

import { Plus } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import { ConfirmDialog } from "@/components/feedback/confirm-dialog";
import { Button } from "@/components/ui/button";
import { DataTable, type DataTableColumnDef } from "@/components/ui/data-table";
import { InfiniteScrollSentinel } from "@/components/ui/infinite-scroll-sentinel";
import type { OptionItem } from "@/components/ui/input-option";
import {
  deleteVehicleAction,
  fetchVehiclesPageAction,
} from "@/features/vehicles/actions/vehicles.actions";
import { VehicleCardList } from "@/features/vehicles/components/vehicle-card-list";
import { buildVehicleColumns } from "@/features/vehicles/components/vehicle-columns";
import { VehicleDesktopFilters } from "@/features/vehicles/components/vehicle-desktop-filters";
import { VehicleMobileFilters } from "@/features/vehicles/components/vehicle-mobile-filters";
import { useCrudMutation } from "@/hooks/use-crud-mutation";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { useDeleteConfirm } from "@/hooks/use-delete-confirm";
import { useMobileInfiniteList } from "@/hooks/use-mobile-infinite-list";
import { useUrlFilters } from "@/hooks/use-url-filters";
import { queryKeys } from "@/lib/query-keys";
import { useAuth } from "@/providers/auth-provider";
import type { Vehicle, VehicleType } from "@/types/domain.types";
import type { PaginationMeta } from "@/types/http.types";

interface VehiclesTableProps {
  vehicles: Vehicle[];
  meta: PaginationMeta;
  vehicleTypes: VehicleType[];
  initialSearch: string;
  initialStatus: string;
  initialTypeId: string;
}

const STATUS_OPTIONS = [
  { value: "", label: "Semua Status" },
  { value: "active", label: "Aktif" },
  { value: "inactive", label: "Nonaktif" },
];

function renderDesktopVehiclesTable(params: {
  columns: DataTableColumnDef<Vehicle>[];
  vehicles: Vehicle[];
  meta: PaginationMeta;
  searchInput: string;
  onSearchChange: (val: string) => void;
  initialStatus: string;
  initialTypeId: string;
  typeOptions: OptionItem[];
  canFilterType: boolean;
  canCreate: boolean;
  canDelete: boolean;
  updateFilters: ReturnType<typeof useUrlFilters>["updateFilters"];
  onOpenVehicle: (v: Vehicle) => void;
  onDeleteVehicle: (v: Vehicle) => void;
}): React.JSX.Element {
  return (
    <div className="hidden md:block">
      <DataTable
        columns={params.columns}
        data={params.vehicles}
        getRowId={(row) => String(row.id)}
        searchValue={params.searchInput}
        onSearchChange={params.onSearchChange}
        searchPlaceholder="Cari kode, nama, atau plat..."
        filterContent={
          <VehicleDesktopFilters
            statusValue={params.initialStatus}
            onStatusChange={(val) => { params.updateFilters({ status: val }); }}
            statusOptions={STATUS_OPTIONS}
            typeValue={params.initialTypeId}
            onTypeChange={(val) => { params.updateFilters({ vehicle_type_id: val }); }}
            typeOptions={params.typeOptions}
            canFilterType={params.canFilterType}
          />
        }
        toolbarRight={
          params.canCreate ? (
            <Button render={<Link href="/vehicles/new" />} size="sm" className="h-9 gap-1.5 rounded-xl px-3.5 text-xs font-semibold shadow-xs">
              <Plus className="size-4" />
              <span>Tambah Kendaraan</span>
            </Button>
          ) : null
        }
        serverPagination={{
          page: params.meta.current_page,
          pageSize: params.meta.per_page,
          totalItems: params.meta.total,
          totalPages: params.meta.last_page,
          onPageChange: (p) => { params.updateFilters({ page: p }, { resetPage: false }); },
          onPageSizeChange: (size) => { params.updateFilters({ per_page: size, page: 1 }); },
        }}
        onRowClick={params.onOpenVehicle}
        onView={params.onOpenVehicle}
        onDelete={params.canDelete ? params.onDeleteVehicle : undefined}
        emptyTitle="Belum ada kendaraan"
        emptyDescription="Tambahkan unit kendaraan armada untuk mulai mengatur jadwal dan dokumen."
      />
    </div>
  );
}

export function VehiclesTable({
  vehicles,
  meta,
  vehicleTypes,
  initialSearch,
  initialStatus,
  initialTypeId,
}: VehiclesTableProps): React.JSX.Element {
  const router = useRouter();
  const { can } = useAuth();
  const { updateFilters } = useUrlFilters();
  const [searchInput, setSearchInput] = useState(initialSearch);
  const debouncedSearch = useDebouncedValue(searchInput, 300);
  const deleteConfirm = useDeleteConfirm<Vehicle>();

  const canCreate = can("vehicles.create");
  const canDelete = can("vehicles.delete");
  const canFilterType = vehicleTypes.length > 0;

  useEffect(() => {
    if (debouncedSearch !== initialSearch) updateFilters({ q: debouncedSearch });
  }, [debouncedSearch, initialSearch, updateFilters]);

  const fetchNextPage = useCallback(
    (page: number) =>
      fetchVehiclesPageAction({
        q: initialSearch || undefined,
        status: initialStatus || undefined,
        vehicle_type_id: initialTypeId || undefined,
        page,
        per_page: meta.per_page,
      }),
    [initialSearch, initialStatus, initialTypeId, meta.per_page]
  );

  const mobileList = useMobileInfiniteList<Vehicle>({
    initialItems: vehicles,
    initialMeta: meta,
    resetKey: `${initialSearch}|${initialStatus}|${initialTypeId}`,
    fetchPage: fetchNextPage,
  });

  const deleteMutation = useCrudMutation({
    mutationFn: (id: number) => deleteVehicleAction(id),
    invalidateKeys: [queryKeys.vehicles.all],
    onSuccess: () => {
      deleteConfirm.close();
    },
    onError: () => {
      deleteConfirm.close();
    },
  });

  const columns = useMemo(() => buildVehicleColumns(), []);
  const typeOptions = useMemo(
    () => [
      { value: "", label: "Semua Tipe" },
      ...vehicleTypes.map((t) => ({ value: String(t.id), label: t.name })),
    ],
    [vehicleTypes]
  );

  return (
    <div className="space-y-4">
      <VehicleMobileFilters
        search={searchInput}
        onSearchChange={setSearchInput}
        statusValue={initialStatus}
        onStatusChange={(val) => { updateFilters({ status: val }); }}
        statusOptions={STATUS_OPTIONS}
        typeValue={initialTypeId}
        onTypeChange={(val) => { updateFilters({ vehicle_type_id: val }); }}
        typeOptions={typeOptions}
        canFilterType={canFilterType}
        canCreate={canCreate}
      />

      <div className="space-y-3 md:hidden">
        <VehicleCardList vehicles={mobileList.items} />
        <InfiniteScrollSentinel
          hasMore={mobileList.hasMore}
          isLoading={mobileList.isLoadingMore}
          error={mobileList.error}
          loadedCount={mobileList.loadedCount}
          totalCount={mobileList.total}
          itemLabel="kendaraan"
          onLoadMore={() => {
            void mobileList.loadMore();
          }}
        />
      </div>

      {renderDesktopVehiclesTable({
        columns,
        vehicles,
        meta,
        searchInput,
        onSearchChange: setSearchInput,
        initialStatus,
        initialTypeId,
        typeOptions,
        canFilterType,
        canCreate,
        canDelete,
        updateFilters,
        onOpenVehicle: (item) => { router.push(`/vehicles/${item.id}`); },
        onDeleteVehicle: deleteConfirm.requestDelete,
      })}

      <ConfirmDialog
        open={deleteConfirm.isOpen}
        onOpenChange={deleteConfirm.setOpen}
        title="Hapus Kendaraan?"
        description={`Kendaraan "${deleteConfirm.target?.code ?? ""} · ${deleteConfirm.target?.name ?? ""}" akan dihapus permanen beserta lampirannya.`}
        isLoading={deleteMutation.isPending}
        onConfirm={() => {
          if (deleteConfirm.target) deleteMutation.mutate(deleteConfirm.target.id);
        }}
      />
    </div>
  );
}
