export const queryKeys = {
  dashboard: {
    all: ["dashboard"] as const,
    analytics: (query: Record<string, unknown>) =>
      ["dashboard", "analytics", query] as const,
  },
  vehicleTypes: {
    all: ["vehicle-types"] as const,
  },
  facilities: {
    all: ["facilities"] as const,
  },
  vehicles: {
    all: ["vehicles"] as const,
    list: (filters: Record<string, unknown>) =>
      ["vehicles", "list", filters] as const,
    detail: (id: number) => ["vehicles", "detail", id] as const,
    options: (q?: string) => ["vehicles", "options", q ?? ""] as const,
  },
  crews: {
    all: ["crews"] as const,
    list: (filters: Record<string, unknown>) =>
      ["crews", "list", filters] as const,
    detail: (id: number) => ["crews", "detail", id] as const,
    options: (q?: string) => ["crews", "options", q ?? ""] as const,
  },
  schedules: {
    all: ["schedules"] as const,
    month: (ym: string, vehicleId: number | null, status: string) =>
      ["schedules", "month", ym, vehicleId ?? "all", status] as const,
    daily: (date: string) => ["schedules", "daily", date] as const,
    lookups: ["schedules", "lookups"] as const,
  },
  bookings: {
    all: ["bookings"] as const,
    confirmed: ["bookings", "confirmed"] as const,
    list: (filters: Record<string, unknown>) =>
      ["bookings", "list", filters] as const,
    detail: (id: number) => ["bookings", "detail", id] as const,
  },
  publicSchedules: {
    all: ["public-schedules"] as const,
    list: (params: Record<string, string>) =>
      ["public-schedules", "list", params] as const,
    settings: ["public-schedules", "settings"] as const,
  },
  companySetting: {
    all: ["company-setting"] as const,
  },
  media: {
    all: ["media"] as const,
    list: (filters: Record<string, unknown>) =>
      ["media", "list", filters] as const,
  },
  users: {
    all: ["users"] as const,
    list: (filters: Record<string, unknown>) =>
      ["users", "list", filters] as const,
  },
  roles: {
    all: ["roles"] as const,
    permissions: ["permissions"] as const,
  },
} as const;
