import "server-only";
import { serverEnv } from "@/config/server-env";
import {
  PUBLIC_SCHEDULES_CACHE_TAG,
  PUBLIC_VEHICLES_CACHE_TAG,
} from "@/features/public-schedules/utils/public-schedule-helpers";
import { ApiError } from "@/lib/api-error";
import { serverApi } from "@/lib/http/server-api";
import type {
  PublicScheduleItem,
  PublicScheduleMeta,
  PublicScheduleSetting,
  PublicVehicle,
} from "@/types/domain.types";

const PUBLIC_REVALIDATE_SECONDS = 30;
const PUBLIC_VEHICLES_REVALIDATE_SECONDS = 60;
const MAX_PUBLIC_PAGES = 5;

export interface PublicScheduleQuery {
  date?: string;
  from?: string;
  to?: string;
}

interface PublicApiEnvelope {
  success?: boolean;
  data?: PublicScheduleItem[];
  meta?: PublicScheduleMeta;
}

interface PublicVehiclesEnvelope {
  success?: boolean;
  data?: PublicVehicle[];
}

function buildPublicUrl(query: PublicScheduleQuery, page: number): string {
  const url = new URL(`${serverEnv.API_URL}/public/schedules`);
  url.searchParams.set("per_page", "100");
  url.searchParams.set("page", String(page));

  if (query.date) {
    url.searchParams.set("date", query.date);
  } else if (query.from && query.to) {
    url.searchParams.set("from", query.from);
    url.searchParams.set("to", query.to);
  }

  return url.toString();
}

function parseJsonSafe(rawText: string): unknown {
  if (!rawText.trim()) return null;
  try {
    return JSON.parse(rawText) as unknown;
  } catch {
    return { message: rawText };
  }
}

async function fetchPublicPage(
  query: PublicScheduleQuery,
  page: number
): Promise<{ data: PublicScheduleItem[]; meta: PublicScheduleMeta }> {
  const response = await fetch(buildPublicUrl(query, page), {
    method: "GET",
    headers: { Accept: "application/json" },
    next: {
      revalidate: PUBLIC_REVALIDATE_SECONDS,
      tags: [PUBLIC_SCHEDULES_CACHE_TAG],
    },
  });

  const rawText = await response.text();
  const payload = parseJsonSafe(rawText);

  if (!response.ok) {
    throw ApiError.fromPayload(response.status, payload);
  }

  const envelope = (payload ?? {}) as PublicApiEnvelope;
  if (envelope.success === false) {
    throw ApiError.fromPayload(response.status || 400, payload);
  }

  const items = Array.isArray(envelope.data) ? envelope.data : [];
  const meta: PublicScheduleMeta = envelope.meta ?? {
    current_page: page,
    last_page: 1,
    per_page: 100,
    total: items.length,
    show_crew: false,
    date: query.date ?? null,
    from: query.from ?? null,
    to: query.to ?? null,
  };

  return { data: items, meta };
}

export const publicSchedulesRepository = {
  async listPublic(
    query: PublicScheduleQuery
  ): Promise<{ data: PublicScheduleItem[]; meta: PublicScheduleMeta }> {
    const first = await fetchPublicPage(query, 1);
    const totalPages = Math.min(first.meta.last_page, MAX_PUBLIC_PAGES);

    if (totalPages <= 1) {
      return first;
    }

    const rest = await Promise.all(
      Array.from({ length: totalPages - 1 }, (_, i) =>
        fetchPublicPage(query, i + 2)
      )
    );

    return {
      data: [...first.data, ...rest.flatMap((pageResult) => pageResult.data)],
      meta: first.meta,
    };
  },

  async listPublicVehicles(): Promise<PublicVehicle[]> {
    const response = await fetch(`${serverEnv.API_URL}/public/vehicles`, {
      method: "GET",
      headers: { Accept: "application/json" },
      next: {
        revalidate: PUBLIC_VEHICLES_REVALIDATE_SECONDS,
        tags: [PUBLIC_VEHICLES_CACHE_TAG],
      },
    });

    const rawText = await response.text();
    const payload = parseJsonSafe(rawText);

    if (!response.ok) {
      throw ApiError.fromPayload(response.status, payload);
    }

    const envelope = (payload ?? {}) as PublicVehiclesEnvelope;
    if (envelope.success === false) {
      throw ApiError.fromPayload(response.status || 400, payload);
    }

    return Array.isArray(envelope.data) ? envelope.data : [];
  },

  getSettings(token?: string): Promise<PublicScheduleSetting> {
    return serverApi.get<PublicScheduleSetting>("/settings/public-schedule", {
      token,
    });
  },

  updateSettings(
    showCrew: boolean,
    token?: string
  ): Promise<PublicScheduleSetting> {
    return serverApi.put<PublicScheduleSetting>(
      "/settings/public-schedule",
      { show_crew: showCrew },
      { token }
    );
  },
};
