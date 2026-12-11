import type { LucideIcon } from "lucide-react";
import {
  Building2,
  ChartNoAxesCombined,
  Bus,
  CalendarDays,
  CalendarRange,
  Globe,
  Images,
  LayoutDashboard,
  ReceiptText,
  Shield,
  Sparkles,
  Tags,
  UserCircle,
  Users,
  UserCog,
} from "lucide-react";
import { can, canAccessDashboard } from "@/lib/auth/permissions";

export interface AppNavItem {
  label: string;
  href: string;
  icon: LucideIcon;
  permission?: string;
  requiresDashboard?: boolean;
}

export interface AppNavGroup {
  key: string;
  label: string | null;
  items: AppNavItem[];
}

const APP_NAV_GROUPS: readonly AppNavGroup[] = [
  {
    key: "main",
    label: null,
    items: [
      {
        label: "Dashboard",
        href: "/",
        icon: LayoutDashboard,
        requiresDashboard: true,
      },
    ],
  },
  {
    key: "operations",
    label: "Operasional",
    items: [
      {
        label: "Daftar Booking",
        href: "/bookings",
        icon: ReceiptText,
        permission: "bookings.view",
      },
      {
        label: "Jadwal Harian",
        href: "/schedules/daily",
        icon: CalendarDays,
        permission: "schedules.view",
      },
      {
        label: "Kalender Jadwal",
        href: "/schedules",
        icon: CalendarRange,
        permission: "schedules.view",
      },
    ],
  },
  {
    key: "reports",
    label: "Analitik",
    items: [
      {
        label: "Laporan",
        href: "/reports",
        icon: ChartNoAxesCombined,
        permission: "analytics.view",
      },
    ],
  },
  {
    key: "fleet",
    label: "Armada",
    items: [
      {
        label: "Kendaraan",
        href: "/vehicles",
        icon: Bus,
        permission: "vehicles.view",
      },
      {
        label: "Tipe Kendaraan",
        href: "/vehicle-types",
        icon: Tags,
        permission: "vehicle-types.view",
      },
      {
        label: "Fasilitas",
        href: "/facilities",
        icon: Sparkles,
        permission: "facilities.view",
      },
    ],
  },
  {
    key: "hr",
    label: "SDM & Dokumen",
    items: [
      {
        label: "Crew",
        href: "/crews",
        icon: Users,
        permission: "crews.view",
      },
      {
        label: "Galeri Media",
        href: "/media",
        icon: Images,
        permission: "media.view",
      },
    ],
  },
  {
    key: "settings",
    label: "Pengaturan",
    items: [
      {
        label: "Pengguna",
        href: "/users",
        icon: UserCog,
        permission: "users.view",
      },
      {
        label: "Role & Akses",
        href: "/roles",
        icon: Shield,
        permission: "roles.view",
      },
      {
        label: "Profil Perusahaan",
        href: "/settings/company",
        icon: Building2,
        permission: "settings.update",
      },
      {
        label: "Jadwal Publik",
        href: "/settings/public-schedule",
        icon: Globe,
        permission: "schedules.update",
      },
      {
        label: "Profil Saya",
        href: "/profile",
        icon: UserCircle,
      },
    ],
  },
];

export function getAppNavGroups(permissions: readonly string[]): AppNavGroup[] {
  const hasDashboard = canAccessDashboard(permissions);
  return APP_NAV_GROUPS.map((group) => ({
    ...group,
    items: group.items.filter((item) => {
      if (item.requiresDashboard) {
        return hasDashboard;
      }
      if (item.permission) {
        return can(permissions, item.permission);
      }
      return true;
    }),
  })).filter((group) => group.items.length > 0);
}

export function isNavItemActive(pathname: string, href: string): boolean {
  const current = pathname.replace(/\/+$/, "") || "/";
  const target = href.replace(/\/+$/, "") || "/";

  if (target === "/") {
    return current === "/";
  }

  if (target === "/schedules") {
    return current === "/schedules";
  }

  return current === target || current.startsWith(`${target}/`);
}
