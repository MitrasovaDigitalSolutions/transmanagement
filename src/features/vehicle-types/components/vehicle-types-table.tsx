"use client";

import { Plus } from "lucide-react";
import { useMemo, useState } from "react";
import { ConfirmDialog } from "@/components/feedback/confirm-dialog";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/ui/data-table";
import { deleteVehicleTypeAction } from "@/features/vehicle-types/actions/vehicle-types.actions";
import { buildVehicleTypeColumns } from "@/features/vehicle-types/components/vehicle-type-columns";
import { VehicleTypeDialog } from "@/features/vehicle-types/components/vehicle-type-dialog";
import type { VehicleTypeWithCount } from "@/features/vehicle-types/repositories/vehicle-types.repository";
import { useCrudMutation } from "@/hooks/use-crud-mutation";
import { useDeleteConfirm } from "@/hooks/use-delete-confirm";
import { queryKeys } from "@/lib/query-keys";
import { useAuth } from "@/providers/auth-provider";

interface VehicleTypesTableProps {
  items: VehicleTypeWithCount[];
}

export function VehicleTypesTable({
  items,
}: VehicleTypesTableProps): React.JSX.Element {
  const { can } = useAuth();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selected, setSelected] = useState<VehicleTypeWithCount | null>(null);
  const deleteConfirm = useDeleteConfirm<VehicleTypeWithCount>();

  const canCreate = can("vehicle-types.create");
  const canUpdate = can("vehicle-types.update");
  const canDelete = can("vehicle-types.delete");

  const deleteMutation = useCrudMutation({
    mutationFn: (id: number) => deleteVehicleTypeAction(id),
    invalidateKeys: [queryKeys.vehicleTypes.all],
    onSuccess: () => {
      deleteConfirm.close();
    },
    onError: () => {
      deleteConfirm.close();
    },
  });

  const columns = useMemo(() => buildVehicleTypeColumns(), []);

  return (
    <div className="space-y-4">
      <DataTable
        columns={columns}
        data={items}
        getRowId={(row) => String(row.id)}
        enableSearch
        searchPlaceholder="Cari nama atau deskripsi tipe..."
        toolbarRight={
          canCreate ? (
            <Button
              size="sm"
              onClick={() => {
                setSelected(null);
                setDialogOpen(true);
              }}
              className="h-9 gap-1.5 rounded-xl px-3.5 text-xs font-semibold shadow-xs"
            >
              <Plus className="size-4" />
              <span>Tambah Tipe</span>
            </Button>
          ) : null
        }
        onEdit={
          canUpdate
            ? (item) => {
                setSelected(item);
                setDialogOpen(true);
              }
            : undefined
        }
        onDelete={
          canDelete
            ? (item) => {
                deleteConfirm.requestDelete(item);
              }
            : undefined
        }
        showActionColumn={canUpdate || canDelete}
        emptyTitle="Belum ada tipe kendaraan"
        emptyDescription="Tambahkan master tipe kendaraan sebelum mendaftarkan unit armada."
      />

      <VehicleTypeDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        vehicleType={selected}
      />

      <ConfirmDialog
        open={deleteConfirm.isOpen}
        onOpenChange={deleteConfirm.setOpen}
        title="Hapus Tipe Kendaraan?"
        description={`Tipe "${deleteConfirm.target?.name ?? ""}" akan dihapus permanen. Tipe yang masih dipakai kendaraan tidak dapat dihapus.`}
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
