export function can(
  permissions: readonly string[],
  permission: string
): boolean {
  return permissions.includes(permission);
}

export function canAny(
  permissions: readonly string[],
  required: readonly string[]
): boolean {
  return required.some((perm) => permissions.includes(perm));
}

export function canAccessDashboard(permissions: readonly string[]): boolean {
  return (
    permissions.includes("vehicles.view") &&
    permissions.includes("crews.view") &&
    permissions.includes("schedules.view")
  );
}

export function isCrewOnly(permissions: readonly string[]): boolean {
  return (
    permissions.includes("schedules.view") &&
    !permissions.includes("schedules.create") &&
    !permissions.includes("crews.view")
  );
}
