"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { FormProvider, useForm, useWatch } from "react-hook-form";
import { FormDialogFooter } from "@/components/forms/form-dialog-footer";
import { FormInput } from "@/components/forms/form-input";
import { BaseDialog } from "@/components/ui/base-dialog";
import { Button } from "@/components/ui/button";
import { saveRoleAction } from "@/features/roles/actions/roles.actions";
import { PermissionMatrix } from "@/features/roles/components/permission-matrix";
import {
  roleSchema,
  type RoleFormValues,
} from "@/features/roles/schemas/role.schemas";
import { useCrudMutation } from "@/hooks/use-crud-mutation";
import { useServerErrors } from "@/hooks/use-server-errors";
import { queryKeys } from "@/lib/query-keys";
import type { Permission, Role } from "@/types/domain.types";

interface RoleFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  role: Role | null;
  allPermissions: Permission[];
  readOnly?: boolean;
}

export function RoleFormDialog({
  open,
  onOpenChange,
  role,
  allPermissions,
  readOnly = false,
}: RoleFormDialogProps): React.JSX.Element {
  const isEdit = Boolean(role);
  const methods = useForm<RoleFormValues>({
    resolver: zodResolver(roleSchema),
    values: {
      name: role?.name ?? "",
      permissions: role?.permissions ?? [],
    },
  });

  const selectedPermissions = useWatch({
    control: methods.control,
    name: "permissions",
  });
  const applyServerErrors = useServerErrors(methods.setError);

  const mutation = useCrudMutation({
    mutationFn: (values: RoleFormValues) =>
      saveRoleAction(role?.id ?? null, values),
    invalidateKeys: [queryKeys.roles.all, queryKeys.users.all],
    onSuccess: () => {
      methods.reset();
      onOpenChange(false);
    },
    onError: (result) => {
      applyServerErrors(result.fieldErrors);
    },
  });

  const handleSubmit = methods.handleSubmit((values) => {
    if (readOnly) {
      return;
    }
    mutation.mutate(values);
  });

  let dialogTitle = "Tambah Role Baru";
  if (readOnly) {
    dialogTitle = `Detail Role: ${role?.name ?? ""}`;
  } else if (isEdit) {
    dialogTitle = "Edit Role & Permission";
  }

  return (
    <BaseDialog
      open={open}
      onOpenChange={(isOpen) => {
        if (!isOpen) {
          methods.reset();
        }
        onOpenChange(isOpen);
      }}
      title={dialogTitle}
      description="Centang hak akses per modul untuk role ini."
      size="xl"
    >
      <FormProvider {...methods}>
        <form
          onSubmit={(e) => {
            void handleSubmit(e);
          }}
          className="space-y-4"
        >
          <FormInput<RoleFormValues>
            name="name"
            label="Nama Role"
            placeholder="Contoh: dispatcher"
            disabled={readOnly}
            required
          />

          <div className="space-y-2">
            <span className="block text-xs font-semibold text-foreground/90">
              Matriks Permission ({selectedPermissions.length} dipilih)
            </span>
            <PermissionMatrix
              allPermissions={allPermissions}
              selected={selectedPermissions}
              readOnly={readOnly}
              onChange={(next) => {
                methods.setValue("permissions", next, { shouldValidate: true });
              }}
            />
          </div>

          {readOnly ? (
            <div className="flex justify-end border-t border-border pt-3">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  onOpenChange(false);
                }}
                className="rounded-xl text-xs"
              >
                Tutup
              </Button>
            </div>
          ) : (
            <FormDialogFooter
              onCancel={() => {
                onOpenChange(false);
              }}
              submitLabel={isEdit ? "Simpan Perubahan" : "Simpan Role"}
              isSubmitting={mutation.isPending}
            />
          )}
        </form>
      </FormProvider>
    </BaseDialog>
  );
}
