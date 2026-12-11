import "server-only";
import { getAnalyticsOverview } from "@/features/dashboard/repositories/analytics.repository";
import { serverApi } from "@/lib/http/server-api";
import type { AnalyticsOverview } from "@/types/analytics.types";
import type {
  Attachment,
  Booking,
  Crew,
  DailyScheduleItem,
  DailyScheduleMeta,
  Schedule,
  Vehicle,
} from "@/types/domain.types";
import { getExpiryState, shiftDateOnly, toDateOnly, todayJakarta } from "@/utils/date";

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
  todayYmd: string;
  totalVehicles: number | null;
  totalCrews: number | null;
  dailyMeta: DailyScheduleMeta | null;
  todayBookings: Booking[];
  upcomingBookings: Booking[];
  urgentUnpaidBookings: Booking[];
  missingDriverBookings: Booking[];
  activeBookingsCount: number;
  unpaidBookingsCount: number;
  totalRemainingAmount: number;
  expiringDocuments: ExpiringDocumentItem[];
  expiringSims: ExpiringSimItem[];
  analytics: AnalyticsOverview | null;
  errors: {
    vehicles: boolean;
    crews: boolean;
    daily: boolean;
    bookings: boolean;
    media: boolean;
    analytics: boolean;
  };
}

function mapOwnerHref(att: Attachment): string | null {
  if (!att.owner) return null;
  return att.owner.type === "vehicle"
    ? `/vehicles/${att.owner.id}`
    : `/crews/${att.owner.id}`;
}

function summarizeBookings(
  bookings: Booking[],
  today: string
): {
  todayBookings: Booking[];
  upcomingBookings: Booking[];
  urgentUnpaidBookings: Booking[];
  missingDriverBookings: Booking[];
  activeBookingsCount: number;
  unpaidBookingsCount: number;
  totalRemainingAmount: number;
} {
  const nextWeek = shiftDateOnly(today, 7);
  const h3Limit = shiftDateOnly(today, 3);
  const todayBookings: Booking[] = [];
  const upcomingBookings: Booking[] = [];
  const urgentUnpaidBookings: Booking[] = [];
  const missingDriverBookings: Booking[] = [];
  let activeBookingsCount = 0;
  let unpaidBookingsCount = 0;
  let totalRemainingAmount = 0;

  for (const b of bookings) {
    if (b.status !== "confirmed") continue;
    const start = toDateOnly(b.start_date);
    const end = toDateOnly(b.end_date) || start;
    if (!start || end < today) continue;

    activeBookingsCount += 1;
    const isUnpaid = b.total_price > 0 && b.payment_status !== "paid";
    if (isUnpaid) {
      unpaidBookingsCount += 1;
      totalRemainingAmount += Math.max(0, b.remaining_amount);
      if (start <= h3Limit) {
        urgentUnpaidBookings.push(b);
      }
    }

    if (start <= nextWeek && b.vehicles.some((bv) => !bv.driver)) {
      missingDriverBookings.push(b);
    }

    if (start <= today && end >= today) {
      todayBookings.push(b);
    } else if (start > today && start <= nextWeek) {
      upcomingBookings.push(b);
    }
  }

  todayBookings.sort((a, b) =>
    (a.departure_time ?? "99:99").localeCompare(b.departure_time ?? "99:99")
  );
  upcomingBookings.sort((a, b) => a.start_date.localeCompare(b.start_date));
  urgentUnpaidBookings.sort((a, b) => a.start_date.localeCompare(b.start_date));
  missingDriverBookings.sort((a, b) => a.start_date.localeCompare(b.start_date));

  return {
    todayBookings,
    upcomingBookings,
    urgentUnpaidBookings,
    missingDriverBookings,
    activeBookingsCount,
    unpaidBookingsCount,
    totalRemainingAmount,
  };
}

export async function getDashboardSummary(
  token: string,
  canViewMedia: boolean,
  canViewBookings: boolean,
  canViewAnalytics: boolean
): Promise<DashboardSummary> {
  const today = todayJakarta();

  const [
    vehiclesRes,
    crewsCountRes,
    dailyRes,
    driversRes,
    mediaRes,
    bookingsRes,
    analyticsRes,
  ] = await Promise.allSettled([
      serverApi.getPaginated<Vehicle>("/vehicles", { token, query: { per_page: 1 } }),
      serverApi.getPaginated<Crew>("/crews", { token, query: { per_page: 1 } }),
      serverApi.getWithMeta<DailyScheduleItem[], DailyScheduleMeta>(
        "/schedules/daily",
        { token, query: { date: today } }
      ),
      serverApi.getPaginated<Crew>("/crews", { token, query: { per_page: 100 } }),
      canViewMedia
        ? serverApi.getPaginated<Attachment>("/media", {
            token,
            query: { category: "document", per_page: 100 },
          })
        : Promise.resolve(null),
      canViewBookings
        ? serverApi.getPaginated<Booking>("/bookings", {
            token,
            query: { status: "confirmed", per_page: 100 },
          })
        : Promise.resolve(null),
      canViewAnalytics
        ? getAnalyticsOverview(token)
        : Promise.resolve(null),
    ]);

  const confirmedBookings =
    bookingsRes.status === "fulfilled" && bookingsRes.value
      ? bookingsRes.value.data
      : [];
  const bookingStats = summarizeBookings(confirmedBookings, today);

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
    todayYmd: today,
    totalVehicles:
      vehiclesRes.status === "fulfilled" ? vehiclesRes.value.meta.total : null,
    totalCrews:
      crewsCountRes.status === "fulfilled" ? crewsCountRes.value.meta.total : null,
    dailyMeta: dailyRes.status === "fulfilled" ? dailyRes.value.meta : null,
    ...bookingStats,
    expiringDocuments,
    expiringSims,
    analytics:
      analyticsRes.status === "fulfilled" ? analyticsRes.value : null,
    errors: {
      vehicles: vehiclesRes.status === "rejected",
      crews: crewsCountRes.status === "rejected",
      daily: dailyRes.status === "rejected",
      bookings: bookingsRes.status === "rejected",
      media: mediaRes.status === "rejected",
      analytics: analyticsRes.status === "rejected",
    },
  };
}

export type DashboardScheduleRef = Pick<Schedule, "id">;
