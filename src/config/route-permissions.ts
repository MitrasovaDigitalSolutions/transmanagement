import { can, canAccessDashboard } from "@/lib/auth/permissions";

export interface RoutePermissionRule {
  prefix: string;
  permission: string;
}

export const ROUTE_PERMISSIONS: readonly RoutePermissionRule[] = [
  { prefix: "/vehicle-types", permission: "vehicle-types.view" },
  { prefix: "/facilities", permission: "facilities.view" },
  { prefix: "/vehicles/new", permission: "vehicles.create" },
  { prefix: "/vehicles", permission: "vehicles.view" },
  { prefix: "/crews/new", permission: "crews.create" },
  { prefix: "/crews", permission: "crews.view" },
  { prefix: "/bookings", permission: "bookings.view" },
  { prefix: "/schedules", permission: "schedules.view" },
  { prefix: "/settings/company", permission: "settings.update" },
  { prefix: "/settings/public-schedule", permission: "schedules.update" },
  { prefix: "/media", permission: "media.view" },
  { prefix: "/users", permission: "users.view" },
  { prefix: "/roles", permission: "roles.view" },
] as const;

export function getRequiredPermission(pathname: string): string | null {
  const normalized = pathname.replace(/\/+$/, "") || "/";
  for (const rule of ROUTE_PERMISSIONS) {
    if (
      normalized === rule.prefix ||
      normalized.startsWith(`${rule.prefix}/`)
    ) {
      return rule.permission;
    }
  }
  return null;
}

export function getDefaultHomePath(permissions: readonly string[]): string {
  if (canAccessDashboard(permissions)) {
    return "/";
  }
  if (can(permissions, "schedules.view")) {
    return "/schedules/daily";
  }
  if (can(permissions, "vehicles.view")) {
    return "/vehicles";
  }
  return "/profile";
}
