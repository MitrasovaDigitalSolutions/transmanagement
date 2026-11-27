"use client";

import { Pencil, Plus, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";
import { ConfirmDialog } from "@/components/feedback/confirm-dialog";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/ui/data-table";
import { DataTableActionButton } from "@/components/ui/data-table-actions";
import { deleteUserAction } from "@/features/users/actions/users.actions";
import { buildUserColumns } from "@/features/users/components/user-columns";
import { UserFormDialog } from "@/features/users/components/user-form-dialog";
import { useCrudMutation } from "@/hooks/use-crud-mutation";
import { useDeleteConfirm } from "@/hooks/use-delete-confirm";
import { useUrlFilters } from "@/hooks/use-url-filters";
import { queryKeys } from "@/lib/query-keys";
import { useAuth } from "@/providers/auth-provider";
import type { Role, User } from "@/types/domain.types";
import type { PaginationMeta } from "@/types/http.types";

interface UsersTableProps {
  users: User[];
  meta: PaginationMeta;
  roles: Role[];
}

export function UsersTable({
  users,
  meta,
  roles,
}: UsersTableProps): React.JSX.Element {
  const { user: currentUser, can } = useAuth();
  const { updateFilters } = useUrlFilters();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const deleteConfirm = useDeleteConfirm<User>();

  const canCreate = can("users.create");
  const canUpdate = can("users.update");
  const canDelete = can("users.delete");
  const canManageSuperadmin = can("roles.update");

  const deleteMutation = useCrudMutation({
    mutationFn: (id: number) => deleteUserAction(id),
    invalidateKeys: [queryKeys.users.all],
    onSuccess: () => {
      deleteConfirm.close();
    },
    onError: () => {
      deleteConfirm.close();
    },
  });

  const columns = useMemo(() => buildUserColumns(), []);

  return (
    <div className="space-y-4">
      <DataTable
        columns={columns}
        data={users}
        getRowId={(row) => String(row.id)}
        enableSearch
        searchPlaceholder="Cari nama, email, atau role..."
        toolbarRight={
          canCreate ? (
            <Button
              size="sm"
              onClick={() => {
                setSelectedUser(null);
                setDialogOpen(true);
              }}
              className="h-9 gap-1.5 rounded-xl px-3.5 text-xs font-semibold shadow-xs"
            >
              <Plus className="size-4" />
              <span>Tambah Pengguna</span>
            </Button>
          ) : null
        }
        serverPagination={{
          page: meta.current_page,
          pageSize: meta.per_page,
          totalItems: meta.total,
          totalPages: meta.last_page,
          onPageChange: (nextPage) => {
            updateFilters({ page: nextPage }, { resetPage: false });
          },
          onPageSizeChange: (nextSize) => {
            updateFilters({ per_page: nextSize, page: 1 });
          },
        }}
        showActionColumn={canUpdate || canDelete}
        renderActions={(row) => {
          const isSuperadminTarget = row.roles.includes("superadmin");
          const lockedForAdmin = isSuperadminTarget && !canManageSuperadmin;
          const isSelf = row.id === currentUser.id;
          return (
            <>
              {canUpdate && !lockedForAdmin ? (
                <DataTableActionButton
                  variant="edit"
                  label="Edit Pengguna"
                  icon={<Pencil className="size-4" />}
                  onClick={() => {
                    setSelectedUser(row);
                    setDialogOpen(true);
                  }}
                />
              ) : null}
              {canDelete && !lockedForAdmin && !isSelf ? (
                <DataTableActionButton
                  variant="delete"
                  label="Hapus Pengguna"
                  icon={<Trash2 className="size-4" />}
                  onClick={() => {
                    deleteConfirm.requestDelete(row);
                  }}
                />
              ) : null}
            </>
          );
        }}
        emptyTitle="Belum ada pengguna"
        emptyDescription="Tambahkan pengguna untuk memberikan akses ke aplikasi."
      />

      <UserFormDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        user={selectedUser}
        roles={roles}
      />

      <ConfirmDialog
        open={deleteConfirm.isOpen}
        onOpenChange={deleteConfirm.setOpen}
        title="Hapus Pengguna?"
        description={`Akun "${deleteConfirm.target?.name ?? ""} (${deleteConfirm.target?.email ?? ""})" akan dihapus permanen.`}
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
