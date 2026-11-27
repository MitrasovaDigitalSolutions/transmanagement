"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Info, Loader2, Save } from "lucide-react";
import { FormProvider, useForm } from "react-hook-form";
import { FormInput } from "@/components/forms/form-input";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { updateOwnProfileAction } from "@/features/profile/actions/profile.actions";
import { ProfileHeaderCard } from "@/features/profile/components/profile-header-card";
import { ProfilePermissionsCard } from "@/features/profile/components/profile-permissions-card";
import {
  profileSchema,
  type ProfileFormValues,
} from "@/features/profile/schemas/profile.schemas";
import { useCrudMutation } from "@/hooks/use-crud-mutation";
import { useServerErrors } from "@/hooks/use-server-errors";
import { useAuth } from "@/providers/auth-provider";

export function ProfileClient(): React.JSX.Element {
  const { user, roles, permissions, can } = useAuth();
  const canUpdateOwnProfile = can("users.update");

  const methods = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    values: {
      name: user.name,
      email: user.email,
      password: "",
    },
  });

  const applyServerErrors = useServerErrors(methods.setError);

  const mutation = useCrudMutation({
    mutationFn: (values: ProfileFormValues) => updateOwnProfileAction(values),
    onSuccess: () => {
      methods.reset({
        name: methods.getValues("name"),
        email: methods.getValues("email"),
        password: "",
      });
    },
    onError: (result) => {
      applyServerErrors(result.fieldErrors);
    },
  });

  const handleSubmit = methods.handleSubmit((values) => {
    mutation.mutate(values);
  });

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
      <div className="space-y-6 lg:col-span-2">
        <ProfileHeaderCard user={user} roles={roles} />

        {canUpdateOwnProfile ? (
          <Card className="rounded-2xl border border-border bg-card p-5 shadow-2xs sm:p-6">
            <h3 className="mb-4 text-sm font-bold text-foreground">
              Ubah Informasi & Kata Sandi
            </h3>
            <FormProvider {...methods}>
              <form
                onSubmit={(e) => {
                  void handleSubmit(e);
                }}
                className="space-y-4"
              >
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <FormInput<ProfileFormValues>
                    name="name"
                    label="Nama"
                    required
                  />
                  <FormInput<ProfileFormValues>
                    name="email"
                    type="email"
                    label="Email"
                    required
                  />
                </div>
                <FormInput<ProfileFormValues>
                  name="password"
                  type="password"
                  label="Kata Sandi Baru (Opsional)"
                  placeholder="Kosongkan jika tidak ingin mengganti kata sandi"
                />
                <div className="flex justify-end border-t border-border pt-3">
                  <Button
                    type="submit"
                    disabled={mutation.isPending}
                    className="h-9 gap-1.5 rounded-xl px-5 text-xs font-semibold"
                  >
                    {mutation.isPending ? (
                      <Loader2 className="size-3.5 animate-spin" />
                    ) : (
                      <Save className="size-3.5" />
                    )}
                    <span>Simpan Profil</span>
                  </Button>
                </div>
              </form>
            </FormProvider>
          </Card>
        ) : (
          <Card className="flex items-start gap-3 rounded-2xl border border-border bg-muted/30 p-4 text-xs text-muted-foreground">
            <Info className="mt-0.5 size-4 shrink-0 text-primary" />
            <span>
              Akun crew bersifat read-only. Hubungi administrator apabila perlu memperbarui email atau kata sandi akun global crew.
            </span>
          </Card>
        )}
      </div>

      <ProfilePermissionsCard permissions={permissions} />
    </div>
  );
}
