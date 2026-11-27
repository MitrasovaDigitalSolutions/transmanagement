import type { Metadata } from "next";
import { ErrorState } from "@/components/feedback/error-state";
import { PageHeader } from "@/components/layout/page-header";
import { RolesTable } from "@/features/roles/components/roles-table";
import { rolesRepository } from "@/features/roles/repositories/roles.repository";
import { getAppSession } from "@/lib/auth/auth";
import type { Permission, Role } from "@/types/domain.types";

export const metadata: Metadata = {
  title: "Role & Akses",
};

export default async function RolesPage(): Promise<React.JSX.Element> {
  const session = await getAppSession();
  let roles: Role[] = [];
  let permissions: Permission[] = [];
  let hasError = false;

  try {
    const [rolesRes, permsRes] = await Promise.all([
      rolesRepository.list(session?.accessToken),
      rolesRepository.listPermissions(session?.accessToken),
    ]);
    roles = rolesRes;
    permissions = permsRes;
  } catch {
    hasError = true;
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Manajemen Role & Permission"
        description="Atur kelompok hak akses tiap modul. Role superadmin bersifat permanen dan tidak dapat diubah."
      />
      {hasError ? (
        <ErrorState message="Gagal memuat daftar role dan permission dari server." />
      ) : (
        <RolesTable roles={roles} allPermissions={permissions} />
      )}
    </div>
  );
}
