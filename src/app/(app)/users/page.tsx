import type { Metadata } from "next";
import { ErrorState } from "@/components/feedback/error-state";
import { PageHeader } from "@/components/layout/page-header";
import { UsersTable } from "@/features/users/components/users-table";
import { usersRepository } from "@/features/users/repositories/users.repository";
import { getAppSession, getCurrentUser } from "@/lib/auth/auth";
import { can } from "@/lib/auth/permissions";
import type { Role, User } from "@/types/domain.types";
import type { PaginationMeta } from "@/types/http.types";

export const metadata: Metadata = {
  title: "Pengguna",
};

interface UsersPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function UsersPage({
  searchParams,
}: UsersPageProps): Promise<React.JSX.Element> {
  const params = await searchParams;
  const page = typeof params.page === "string" ? Number(params.page) || 1 : 1;
  const perPage =
    typeof params.per_page === "string" ? Number(params.per_page) || 20 : 20;

  const [session, currentUser] = await Promise.all([
    getAppSession(),
    getCurrentUser(),
  ]);
  const canViewRoles = currentUser
    ? can(currentUser.permissions, "roles.view")
    : false;

  let users: User[] = [];
  let meta: PaginationMeta = {
    current_page: 1,
    last_page: 1,
    per_page: perPage,
    total: 0,
  };
  let roles: Role[] = [];
  let hasError = false;

  try {
    const [usersRes, rolesRes] = await Promise.all([
      usersRepository.list(page, perPage, session?.accessToken),
      canViewRoles
        ? usersRepository.listRoles(session?.accessToken)
        : Promise.resolve([]),
    ]);
    users = usersRes.data;
    meta = usersRes.meta;
    roles = rolesRes;
  } catch {
    hasError = true;
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Manajemen Pengguna"
        description="Kelola akun operator, admin, dan akun global crew beserta role aksesnya."
      />
      {hasError ? (
        <ErrorState message="Gagal memuat daftar pengguna dari server." />
      ) : (
        <UsersTable users={users} meta={meta} roles={roles} />
      )}
    </div>
  );
}
