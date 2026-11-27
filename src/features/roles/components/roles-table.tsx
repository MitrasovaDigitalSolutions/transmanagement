"use client";

import { Plus } from "lucide-react";
import { useState } from "react";
import { ConfirmDialog } from "@/components/feedback/confirm-dialog";
import { Button } from "@/components/ui/button";
import { deleteRoleAction } from "@/features/roles/actions/roles.actions";
import { RoleCard } from "@/features/roles/components/role-card";
import { RoleFormDialog } from "@/features/roles/components/role-form-dialog";
import { useCrudMutation } from "@/hooks/use-crud-mutation";
import { useDeleteConfirm } from "@/hooks/use-delete-confirm";
import { queryKeys } from "@/lib/query-keys";
import { useAuth } from "@/providers/auth-provider";
import type { Permission, Role } from "@/types/domain.types";

interface RolesTableProps {
  roles: Role[];
  allPermissions: Permission[];
}

export function RolesTable({
  roles,
  allPermissions,
}: RolesTableProps): React.JSX.Element {
  const { can } = useAuth();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedRole, setSelectedRole] = useState<Role | null>(null);
  const [viewOnly, setViewOnly] = useState(false);
  const deleteConfirm = useDeleteConfirm<Role>();

  const canCreate = can("roles.create");
  const canUpdate = can("roles.update");
  const canDelete = can("roles.delete");

  const deleteMutation = useCrudMutation({
    mutationFn: (id: number) => deleteRoleAction(id),
    invalidateKeys: [queryKeys.roles.all, queryKeys.users.all],
    onSuccess: () => {
      deleteConfirm.close();
    },
    onError: () => {
      deleteConfirm.close();
    },
  });

  return (
    <div className="space-y-4">
      {canCreate ? (
        <div className="flex justify-end">
          <Button
            size="sm"
            onClick={() => {
              setSelectedRole(null);
              setViewOnly(false);
              setDialogOpen(true);
            }}
            className="h-9 gap-1.5 rounded-xl px-3.5 text-xs font-semibold shadow-xs"
          >
            <Plus className="size-4" />
            <span>Tambah Role</span>
          </Button>
        </div>
      ) : null}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {roles.map((role) => (
          <RoleCard
            key={role.id}
            role={role}
            totalPermissions={allPermissions.length}
            canUpdate={canUpdate}
            canDelete={canDelete}
            onView={(target) => {
              setSelectedRole(target);
              setViewOnly(true);
              setDialogOpen(true);
            }}
            onEdit={(target) => {
              setSelectedRole(target);
              setViewOnly(false);
              setDialogOpen(true);
            }}
            onDelete={(target) => {
              deleteConfirm.requestDelete(target);
            }}
          />
        ))}
      </div>

      <RoleFormDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        role={selectedRole}
        allPermissions={allPermissions}
        readOnly={viewOnly}
      />

      <ConfirmDialog
        open={deleteConfirm.isOpen}
        onOpenChange={deleteConfirm.setOpen}
        title="Hapus Role?"
        description={`Role "${deleteConfirm.target?.name ?? ""}" akan dihapus permanen. Role yang masih dipakai user tidak dapat dihapus.`}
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
