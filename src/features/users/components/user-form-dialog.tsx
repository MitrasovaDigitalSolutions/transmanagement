"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Shield } from "lucide-react";
import { FormProvider, useForm, useWatch } from "react-hook-form";
import { FormDialogFooter } from "@/components/forms/form-dialog-footer";
import { FormInput } from "@/components/forms/form-input";
import { BaseDialog } from "@/components/ui/base-dialog";
import { saveUserAction } from "@/features/users/actions/users.actions";
import {
  createUserSchema,
  updateUserSchema,
  type UserFormValues,
} from "@/features/users/schemas/user.schemas";
import { useCrudMutation } from "@/hooks/use-crud-mutation";
import { useServerErrors } from "@/hooks/use-server-errors";
import { queryKeys } from "@/lib/query-keys";
import { cn } from "@/lib/utils";
import { useAuth } from "@/providers/auth-provider";
import type { Role, User } from "@/types/domain.types";

interface UserFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  user: User | null;
  roles: Role[];
}

export function UserFormDialog({
  open,
  onOpenChange,
  user,
  roles,
}: UserFormDialogProps): React.JSX.Element {
  const { can } = useAuth();
  const canAssignSuperadmin = can("roles.update");
  const isEdit = Boolean(user);

  const visibleRoles = roles.filter(
    (role) => canAssignSuperadmin || role.name !== "superadmin"
  );

  const methods = useForm<UserFormValues>({
    resolver: zodResolver(isEdit ? updateUserSchema : createUserSchema),
    values: {
      name: user?.name ?? "",
      email: user?.email ?? "",
      password: "",
      roles: user?.roles ?? [],
    },
  });

  const selectedRoles = useWatch({ control: methods.control, name: "roles" });
  const applyServerErrors = useServerErrors(methods.setError);

  const mutation = useCrudMutation({
    mutationFn: (values: UserFormValues) =>
      saveUserAction(user?.id ?? null, values),
    invalidateKeys: [queryKeys.users.all],
    onSuccess: () => {
      methods.reset();
      onOpenChange(false);
    },
    onError: (result) => {
      applyServerErrors(result.fieldErrors);
    },
  });

  const toggleRole = (roleName: string): void => {
    const exists = selectedRoles.includes(roleName);
    const next = exists
      ? selectedRoles.filter((r) => r !== roleName)
      : [...selectedRoles, roleName];
    methods.setValue("roles", next, { shouldValidate: true });
  };

  const handleSubmit = methods.handleSubmit((values) => {
    mutation.mutate(values);
  });

  const roleError = methods.formState.errors.roles?.message;

  return (
    <BaseDialog
      open={open}
      onOpenChange={(isOpen) => {
        if (!isOpen) {
          methods.reset();
        }
        onOpenChange(isOpen);
      }}
      title={isEdit ? "Edit Pengguna" : "Tambah Pengguna"}
      description="Atur identitas akun dan role akses operasional."
      size="md"
    >
      <FormProvider {...methods}>
        <form
          onSubmit={(e) => {
            void handleSubmit(e);
          }}
          className="space-y-4"
        >
          <FormInput<UserFormValues>
            name="name"
            label="Nama Lengkap"
            placeholder="Operator Armada"
            maxLength={255}
            required
          />
          <FormInput<UserFormValues>
            name="email"
            type="email"
            label="Alamat Email"
            placeholder="operator@mitrasova.id"
            maxLength={255}
            required
          />
          <FormInput<UserFormValues>
            name="password"
            type="password"
            label={isEdit ? "Kata Sandi Baru (Opsional)" : "Kata Sandi"}
            placeholder={
              isEdit ? "Kosongkan jika tidak diubah" : "Minimal 8 karakter"
            }
            required={!isEdit}
          />

          <div className="space-y-2">
            <span className="block text-xs font-semibold text-foreground/90">
              Role Akses <span className="text-rose-500">*</span>
            </span>
            <div className="flex flex-wrap gap-2">
              {visibleRoles.map((role) => {
                const active = selectedRoles.includes(role.name);
                return (
                  <button
                    key={role.id}
                    type="button"
                    onClick={() => {
                      toggleRole(role.name);
                    }}
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold capitalize transition-colors",
                      active
                        ? "border-primary bg-primary/10 text-primary"
                        : "border-border bg-muted/40 text-muted-foreground hover:text-foreground"
                    )}
                  >
                    <Shield className="size-3.5" />
                    <span>{role.name}</span>
                  </button>
                );
              })}
            </div>
            {roleError ? (
              <p className="text-[11px] font-medium text-rose-500">
                {roleError}
              </p>
            ) : null}
          </div>

          <FormDialogFooter
            onCancel={() => {
              onOpenChange(false);
            }}
            submitLabel={isEdit ? "Simpan Perubahan" : "Buat Pengguna"}
            isSubmitting={mutation.isPending}
          />
        </form>
      </FormProvider>
    </BaseDialog>
  );
}
