"use client";

import { Plus } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { ConfirmDialog } from "@/components/feedback/confirm-dialog";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/ui/data-table";
import { deleteVehicleAction } from "@/features/vehicles/actions/vehicles.actions";
import { VehicleCardList } from "@/features/vehicles/components/vehicle-card-list";
import { buildVehicleColumns } from "@/features/vehicles/components/vehicle-columns";
import { VehicleDesktopFilters } from "@/features/vehicles/components/vehicle-desktop-filters";
import { VehicleMobileFilters } from "@/features/vehicles/components/vehicle-mobile-filters";
import { useCrudMutation } from "@/hooks/use-crud-mutation";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { useDeleteConfirm } from "@/hooks/use-delete-confirm";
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
        onStatusChange={(val) => {
          updateFilters({ status: val });
        }}
        statusOptions={STATUS_OPTIONS}
        typeValue={initialTypeId}
        onTypeChange={(val) => {
          updateFilters({ vehicle_type_id: val });
        }}
        typeOptions={typeOptions}
        canFilterType={canFilterType}
        canCreate={canCreate}
      />
      <div className="md:hidden">
        <VehicleCardList vehicles={vehicles} />
      </div>
      <div className="hidden md:block">
        <DataTable
          columns={columns}
          data={vehicles}
          getRowId={(row) => String(row.id)}
          searchValue={searchInput}
          onSearchChange={setSearchInput}
          searchPlaceholder="Cari kode, nama, atau plat..."
          filterContent={
            <VehicleDesktopFilters
              statusValue={initialStatus}
              onStatusChange={(val) => {
                updateFilters({ status: val });
              }}
              statusOptions={STATUS_OPTIONS}
              typeValue={initialTypeId}
              onTypeChange={(val) => {
                updateFilters({ vehicle_type_id: val });
              }}
              typeOptions={typeOptions}
              canFilterType={canFilterType}
            />
          }
          toolbarRight={
            canCreate ? (
              <Button
                render={<Link href="/vehicles/new" />}
                size="sm"
                className="h-9 gap-1.5 rounded-xl px-3.5 text-xs font-semibold shadow-xs"
              >
                <Plus className="size-4" />
                <span>Tambah Kendaraan</span>
              </Button>
            ) : null
          }
          serverPagination={{
            page: meta.current_page,
            pageSize: meta.per_page,
            totalItems: meta.total,
            totalPages: meta.last_page,
            onPageChange: (p) => {
              updateFilters({ page: p }, { resetPage: false });
            },
            onPageSizeChange: (size) => {
              updateFilters({ per_page: size, page: 1 });
            },
          }}
          onRowClick={(item) => {
            router.push(`/vehicles/${item.id}`);
          }}
          onView={(item) => {
            router.push(`/vehicles/${item.id}`);
          }}
          onDelete={canDelete ? deleteConfirm.requestDelete : undefined}
          emptyTitle="Belum ada kendaraan"
          emptyDescription="Tambahkan unit kendaraan armada untuk mulai mengatur jadwal dan dokumen."
        />
      </div>
      <ConfirmDialog
        open={deleteConfirm.isOpen}
        onOpenChange={deleteConfirm.setOpen}
        title="Hapus Kendaraan?"
        description={`Kendaraan "${deleteConfirm.target?.code ?? ""} · ${deleteConfirm.target?.name ?? ""}" akan dihapus permanen beserta lampirannya.`}
        isLoading={deleteMutation.isPending}
        onConfirm={() => {
          if (deleteConfirm.target) {
            deleteMutation.mutate(deleteConfirm.target.id);
          }
        }}
      />
    </div>
  );
}
