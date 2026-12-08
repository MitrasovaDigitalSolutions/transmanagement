import "server-only";
import { serverApi } from "@/lib/http/server-api";
import type {
  Crew,
  DailyScheduleItem,
  DailyScheduleMeta,
  Facility,
  Schedule,
  ScheduleStatus,
  Vehicle,
} from "@/types/domain.types";

export interface ScheduleRangeFilters {
  from: string;
  to: string;
  vehicleId?: number | null;
  status?: ScheduleStatus | "";
}

export interface ScheduleCreatePayload {
  vehicle_id: number;
  schedule_date?: string;
  start_date?: string;
  end_date?: string;
  status: ScheduleStatus;
  departure_time: string | null;
  destination: string | null;
  driver_id: number | null;
  kondektur_id: number | null;
  notes: string | null;
}

export interface ScheduleUpdatePayload {
  vehicle_id?: number;
  schedule_date?: string;
  status?: ScheduleStatus;
  departure_time?: string | null;
  destination?: string | null;
  driver_id?: number | null;
  kondektur_id?: number | null;
  notes?: string | null;
}

export const schedulesRepository = {
  async listRange(
    filters: ScheduleRangeFilters,
    token?: string
  ): Promise<Schedule[]> {
    const query = {
      from: filters.from,
      to: filters.to,
      vehicle_id: filters.vehicleId ?? undefined,
      status: filters.status ?? undefined,
      per_page: 100,
      page: 1,
    };

    const firstPage = await serverApi.getPaginated<Schedule>("/schedules", {
      token,
      query,
    });

    const totalPages = Math.min(firstPage.meta.last_page, 10);
    if (totalPages <= 1) {
      return firstPage.data;
    }

    const restPages = await Promise.all(
      Array.from({ length: totalPages - 1 }, (_, i) =>
        serverApi.getPaginated<Schedule>("/schedules", {
          token,
          query: { ...query, page: i + 2 },
        })
      )
    );

    return [
      ...firstPage.data,
      ...restPages.flatMap((pageResult) => pageResult.data),
    ];
  },

  getDaily(
    date: string,
    token?: string
  ): Promise<{ data: DailyScheduleItem[]; meta: DailyScheduleMeta }> {
    return serverApi.getWithMeta<DailyScheduleItem[], DailyScheduleMeta>(
      "/schedules/daily",
      {
        token,
        query: { date },
      }
    );
  },

  create(
    payload: ScheduleCreatePayload,
    token?: string
  ): Promise<{ data: Schedule[]; meta: { saved: number }; message?: string }> {
    return serverApi.postWithMeta<Schedule[], { saved: number }>(
      "/schedules",
      payload,
      { token }
    );
  },

  update(
    id: number,
    payload: ScheduleUpdatePayload,
    token?: string
  ): Promise<Schedule> {
    return serverApi.put<Schedule>(`/schedules/${id}`, payload, { token });
  },

  delete(id: number, token?: string): Promise<undefined> {
    return serverApi.delete(`/schedules/${id}`, { token });
  },

  async listAllVehicles(token?: string): Promise<Vehicle[]> {
    const first = await serverApi.getPaginated<Vehicle>("/vehicles", {
      token,
      query: { per_page: 100, page: 1 },
    });
    const totalPages = Math.min(first.meta.last_page, 5);
    if (totalPages <= 1) {
      return first.data;
    }
    const rest = await Promise.all(
      Array.from({ length: totalPages - 1 }, (_, i) =>
        serverApi.getPaginated<Vehicle>("/vehicles", {
          token,
          query: { per_page: 100, page: i + 2 },
        })
      )
    );
    return [...first.data, ...rest.flatMap((r) => r.data)];
  },

  async listActiveCrews(token?: string): Promise<Crew[]> {
    const res = await serverApi.getPaginated<Crew>("/crews", {
      token,
      query: { status: "active", per_page: 100 },
    });
    return res.data;
  },

  async listActiveFacilities(token?: string): Promise<Facility[]> {
    return serverApi.get<Facility[]>("/facilities", {
      token,
      query: { active: 1 },
    });
  },
};
