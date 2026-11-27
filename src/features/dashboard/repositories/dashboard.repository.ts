import "server-only";
import { serverApi } from "@/lib/http/server-api";
import type {
  Attachment,
  Crew,
  DailyScheduleItem,
  DailyScheduleMeta,
  Schedule,
  Vehicle,
} from "@/types/domain.types";
import { getExpiryState, todayJakarta } from "@/utils/date";

export interface ExpiringDocumentItem {
  id: number;
  label: string;
  ownerName: string;
  ownerHref: string | null;
  expiresAt: string;
  state: "expired" | "soon";
}

export interface ExpiringSimItem {
  id: number;
  name: string;
  simType: string | null;
  simNumber: string | null;
  expiresAt: string;
  state: "expired" | "soon";
}

export interface DashboardSummary {
  totalVehicles: number | null;
  totalCrews: number | null;
  dailyMeta: DailyScheduleMeta | null;
  maintenanceItems: DailyScheduleItem[];
  expiringDocuments: ExpiringDocumentItem[];
  expiringSims: ExpiringSimItem[];
  errors: {
    vehicles: boolean;
    crews: boolean;
    daily: boolean;
    media: boolean;
  };
}

function mapOwnerHref(att: Attachment): string | null {
  if (!att.owner) {
    return null;
  }
  return att.owner.type === "vehicle"
    ? `/vehicles/${att.owner.id}`
    : `/crews/${att.owner.id}`;
}

export async function getDashboardSummary(
  token: string,
  canViewMedia: boolean
): Promise<DashboardSummary> {
  const today = todayJakarta();

  const [vehiclesRes, crewsCountRes, dailyRes, driversRes, mediaRes] =
    await Promise.allSettled([
      serverApi.getPaginated<Vehicle>("/vehicles", {
        token,
        query: { per_page: 1 },
      }),
      serverApi.getPaginated<Crew>("/crews", {
        token,
        query: { per_page: 1 },
      }),
      serverApi.getWithMeta<DailyScheduleItem[], DailyScheduleMeta>(
        "/schedules/daily",
        {
          token,
          query: { date: today },
        }
      ),
      serverApi.getPaginated<Crew>("/crews", {
        token,
        query: { type: "driver", per_page: 100 },
      }),
      canViewMedia
        ? serverApi.getPaginated<Attachment>("/media", {
            token,
            query: { category: "document", per_page: 100 },
          })
        : Promise.resolve(null),
    ]);

  const dailyItems =
    dailyRes.status === "fulfilled" ? dailyRes.value.data : [];
  const maintenanceItems = dailyItems.filter(
    (item) => item.status === "maintenance" || item.status === "off"
  );

  const expiringSims: ExpiringSimItem[] = [];
  if (driversRes.status === "fulfilled") {
    for (const driver of driversRes.value.data) {
      const state = getExpiryState(driver.sim_expires_at, today);
      if ((state === "expired" || state === "soon") && driver.sim_expires_at) {
        expiringSims.push({
          id: driver.id,
          name: driver.name,
          simType: driver.sim_type,
          simNumber: driver.sim_number,
          expiresAt: driver.sim_expires_at,
          state,
        });
      }
    }
  }

  const expiringDocuments: ExpiringDocumentItem[] = [];
  if (mediaRes.status === "fulfilled" && mediaRes.value) {
    for (const att of mediaRes.value.data) {
      const state = getExpiryState(att.expires_at, today);
      if ((state === "expired" || state === "soon") && att.expires_at) {
        expiringDocuments.push({
          id: att.id,
          label: att.label ?? att.original_name,
          ownerName: att.owner?.name ?? "Pemilik dihapus",
          ownerHref: mapOwnerHref(att),
          expiresAt: att.expires_at,
          state,
        });
      }
    }
  }

  return {
    totalVehicles:
      vehiclesRes.status === "fulfilled" ? vehiclesRes.value.meta.total : null,
    totalCrews:
      crewsCountRes.status === "fulfilled"
        ? crewsCountRes.value.meta.total
        : null,
    dailyMeta: dailyRes.status === "fulfilled" ? dailyRes.value.meta : null,
    maintenanceItems,
    expiringDocuments,
    expiringSims,
    errors: {
      vehicles: vehiclesRes.status === "rejected",
      crews: crewsCountRes.status === "rejected",
      daily: dailyRes.status === "rejected",
      media: mediaRes.status === "rejected",
    },
  };
}

export type DashboardScheduleRef = Pick<Schedule, "id">;
