import "server-only";
import { serverApi } from "@/lib/http/server-api";
import type { Attachment } from "@/types/domain.types";
import type { PaginatedResult } from "@/types/http.types";

export interface MediaListFilters {
  q?: string;
  category?: string;
  attachable_type?: string;
  page?: number;
  per_page?: number;
}

export interface MediaMetadataPayload {
  label: string | null;
  expires_at: string | null;
}

export const mediaRepository = {
  list(
    filters: MediaListFilters,
    token?: string
  ): Promise<PaginatedResult<Attachment>> {
    return serverApi.getPaginated<Attachment>("/media", {
      token,
      query: {
        q: filters.q,
        category: filters.category,
        attachable_type: filters.attachable_type,
        page: filters.page ?? 1,
        per_page: filters.per_page ?? 24,
      },
    });
  },

  updateMetadata(
    id: number,
    payload: MediaMetadataPayload,
    token?: string
  ): Promise<Attachment> {
    return serverApi.put<Attachment>(`/media/${id}`, payload, { token });
  },
};
