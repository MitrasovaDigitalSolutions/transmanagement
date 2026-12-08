"use client";

import { Plus, Sparkles } from "lucide-react";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { ConfirmDialog } from "@/components/feedback/confirm-dialog";
import { Button } from "@/components/ui/button";
import { DataTable, type DataTableColumnDef } from "@/components/ui/data-table";
import { StatusBadge } from "@/components/ui/status-badge";
import { deleteFacilityAction } from "@/features/facilities/actions/facilities.actions";
import { FacilityDialog } from "@/features/facilities/components/facility-dialog";
import { FacilityMobileList } from "@/features/facilities/components/facility-mobile-list";
import { useCrudMutation } from "@/hooks/use-crud-mutation";
import { useDeleteConfirm } from "@/hooks/use-delete-confirm";
import { queryKeys } from "@/lib/query-keys";
import { useAuth } from "@/providers/auth-provider";
import type { Facility } from "@/types/domain.types";

interface FacilitiesTableProps {
  facilities: Facility[];
}

function buildFacilityColumns(): DataTableColumnDef<Facility>[] {
  return [
    {
      accessorKey: "name",
      header: "Nama Fasilitas",
      cell: ({ row }) => (
        <div className="flex items-center gap-2.5">
          <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <Sparkles className="size-4" />
          </div>
          <span className="font-bold text-foreground">{row.original.name}</span>
        </div>
      ),
    },
    {
      accessorKey: "description",
      header: "Deskripsi",
      cell: ({ row }) => (
        <span className="text-muted-foreground">
          {row.original.description ?? "—"}
        </span>
      ),
    },
    {
      accessorKey: "is_active",
      header: "Status",
      cell: ({ row }) => (
        <StatusBadge status={row.original.is_active ? "active" : "inactive"} />
      ),
    },
  ];
}

export function FacilitiesTable({
  facilities,
}: FacilitiesTableProps): React.JSX.Element {
  const router = useRouter();
  const { can } = useAuth();
  const [search, setSearch] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Facility | null>(null);
  const deleteConfirm = useDeleteConfirm<Facility>();

  const canCreate = can("facilities.create");
  const canUpdate = can("facilities.update");
  const canDelete = can("facilities.delete");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return facilities;
    return facilities.filter(
      (f) =>
        f.name.toLowerCase().includes(q) ||
        (f.description ?? "").toLowerCase().includes(q)
    );
  }, [facilities, search]);

  const deleteMutation = useCrudMutation({
    mutationFn: (id: number) => deleteFacilityAction(id),
    invalidateKeys: [queryKeys.facilities.all, queryKeys.schedules.lookups],
    onSuccess: () => {
      deleteConfirm.close();
      router.refresh();
    },
    onError: () => {
      deleteConfirm.close();
    },
  });

  const columns = useMemo(() => buildFacilityColumns(), []);

  const openCreate = (): void => {
    setEditing(null);
    setDialogOpen(true);
  };

  const openEdit = (item: Facility): void => {
    setEditing(item);
    setDialogOpen(true);
  };

  return (
    <div className="space-y-4">
      <FacilityMobileList
        facilities={filtered}
        canCreate={canCreate}
        canUpdate={canUpdate}
        canDelete={canDelete}
        onCreate={openCreate}
        onEdit={openEdit}
        onDelete={deleteConfirm.requestDelete}
      />

      <div className="hidden md:block">
        <DataTable
          columns={columns}
          data={filtered}
          getRowId={(row) => String(row.id)}
          searchValue={search}
          onSearchChange={setSearch}
          searchPlaceholder="Cari nama atau deskripsi fasilitas..."
          toolbarRight={
            canCreate ? (
              <Button
                type="button"
                size="sm"
                onClick={openCreate}
                className="h-9 gap-1.5 rounded-xl px-3.5 text-xs font-semibold shadow-xs"
              >
                <Plus className="size-4" />
                <span>Tambah Fasilitas</span>
              </Button>
            ) : null
          }
          onEdit={canUpdate ? openEdit : undefined}
          onDelete={canDelete ? deleteConfirm.requestDelete : undefined}
          emptyTitle="Belum ada fasilitas"
          emptyDescription="Tambahkan master fasilitas seperti Bantal, Selimut, Leg-Rest, atau Dispenser."
        />
      </div>

      <FacilityDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        facility={editing}
      />

      <ConfirmDialog
        open={deleteConfirm.isOpen}
        onOpenChange={deleteConfirm.setOpen}
        title="Hapus Fasilitas?"
        description={`Fasilitas "${deleteConfirm.target?.name ?? ""}" akan dihapus permanen jika tidak sedang dipakai di booking.`}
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
