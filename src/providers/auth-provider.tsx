"use client";

import { createContext, useCallback, useContext, useMemo, type ReactNode } from "react";
import {
  can as hasPermission,
  canAny as hasAnyPermission,
  isCrewOnly as checkCrewOnly,
} from "@/lib/auth/permissions";
import type { AuthUser } from "@/types/domain.types";

interface AuthContextValue {
  user: AuthUser;
  roles: string[];
  permissions: string[];
  can: (permission: string) => boolean;
  canAny: (required: readonly string[]) => boolean;
  isCrewOnly: boolean;
}

const AuthContext = createContext<AuthContextValue | null>(null);

interface AuthProviderProps {
  user: AuthUser;
  children: ReactNode;
}

export function AuthProvider({
  user,
  children,
}: AuthProviderProps): React.JSX.Element {
  const can = useCallback(
    (permission: string) => hasPermission(user.permissions, permission),
    [user.permissions]
  );

  const canAny = useCallback(
    (required: readonly string[]) =>
      hasAnyPermission(user.permissions, required),
    [user.permissions]
  );

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      roles: user.roles,
      permissions: user.permissions,
      can,
      canAny,
      isCrewOnly: checkCrewOnly(user.permissions),
    }),
    [user, can, canAny]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth harus digunakan di dalam AuthProvider.");
  }
  return ctx;
}
