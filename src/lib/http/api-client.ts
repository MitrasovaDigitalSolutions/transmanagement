import { ApiError } from "@/lib/api-error";
import type {
  ApiMetaResult,
  ApiResponse,
  PaginatedResult,
  PaginationMeta,
} from "@/types/http.types";

export type QueryParamValue = string | number | boolean | null | undefined;

export interface ApiRequestOptions {
  baseUrl: string;
  token?: string | null;
  query?: Record<string, QueryParamValue>;
  headers?: Record<string, string>;
  cache?: RequestCache;
  signal?: AbortSignal;
}

function buildRequestUrl(
  baseUrl: string,
  path: string,
  query?: Record<string, QueryParamValue>
): string {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  const url = new URL(`${baseUrl}${normalizedPath}`);

  if (query) {
    for (const [key, value] of Object.entries(query)) {
      if (value !== undefined && value !== null && value !== "") {
        url.searchParams.set(key, String(value));
      }
    }
  }

  return url.toString();
}

function buildHeaders(
  options: ApiRequestOptions,
  hasJsonBody: boolean
): Headers {
  const headers = new Headers(options.headers);
  headers.set("Accept", "application/json");

  if (hasJsonBody && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  if (options.token) {
    headers.set("Authorization", `Bearer ${options.token}`);
  }

  return headers;
}

function parseJsonSafely(rawText: string): unknown {
  if (!rawText.trim()) {
    return null;
  }
  try {
    return JSON.parse(rawText) as unknown;
  } catch {
    return { message: rawText };
  }
}

async function performFetch(
  method: string,
  path: string,
  body: unknown,
  options: ApiRequestOptions
): Promise<{ status: number; payload: unknown }> {
  const isFormData = body instanceof FormData;
  const hasJsonBody = body !== undefined && !isFormData;
  const headers = buildHeaders(options, hasJsonBody);
  const url = buildRequestUrl(options.baseUrl, path, options.query);

  let serializedBody: BodyInit | undefined;
  if (isFormData) {
    serializedBody = body;
  } else if (hasJsonBody) {
    serializedBody = JSON.stringify(body);
  }

  const response = await fetch(url, {
    method,
    headers,
    body: serializedBody,
    cache: options.cache ?? "no-store",
    signal: options.signal,
  });

  const rawText = response.status === 204 ? "" : await response.text();
  const payload = parseJsonSafely(rawText);

  if (!response.ok) {
    throw ApiError.fromPayload(response.status, payload);
  }

  if (payload && typeof payload === "object" && "success" in payload) {
    const wrapped = payload as Partial<ApiResponse<unknown>>;
    if (wrapped.success === false) {
      throw ApiError.fromPayload(response.status || 400, payload);
    }
  }

  return { status: response.status, payload };
}

function extractData(payload: unknown): unknown {
  if (payload && typeof payload === "object" && "data" in payload) {
    const wrapped = payload as Partial<ApiResponse<unknown>>;
    if (wrapped.data !== undefined) {
      return wrapped.data;
    }
  }
  return payload;
}

function extractWithMeta<T, TMeta>(
  payload: unknown
): ApiMetaResult<T, TMeta> {
  const wrapped = (payload ?? {}) as Partial<ApiResponse<T, TMeta>>;
  return {
    data: (wrapped.data !== undefined ? wrapped.data : payload) as T,
    meta: wrapped.meta as TMeta,
    message: typeof wrapped.message === "string" ? wrapped.message : undefined,
  };
}

export const apiClient = {
  async get<T>(path: string, options: ApiRequestOptions): Promise<T> {
    const { payload } = await performFetch("GET", path, undefined, options);
    return extractData(payload) as T;
  },

  async getPaginated<T>(
    path: string,
    options: ApiRequestOptions
  ): Promise<PaginatedResult<T>> {
    const { payload } = await performFetch("GET", path, undefined, options);
    const result = extractWithMeta<T[], PaginationMeta | undefined>(payload);
    const items = Array.isArray(result.data) ? result.data : [];
    const meta: PaginationMeta = result.meta ?? {
      current_page: 1,
      last_page: 1,
      per_page: items.length || 20,
      total: items.length,
    };
    return { data: items, meta };
  },

  async getWithMeta<T, TMeta>(
    path: string,
    options: ApiRequestOptions
  ): Promise<ApiMetaResult<T, TMeta>> {
    const { payload } = await performFetch("GET", path, undefined, options);
    return extractWithMeta<T, TMeta>(payload);
  },

  async post<T>(
    path: string,
    body: unknown,
    options: ApiRequestOptions
  ): Promise<T> {
    const { payload } = await performFetch("POST", path, body, options);
    return extractData(payload) as T;
  },

  async postWithMeta<T, TMeta>(
    path: string,
    body: unknown,
    options: ApiRequestOptions
  ): Promise<ApiMetaResult<T, TMeta>> {
    const { payload } = await performFetch("POST", path, body, options);
    return extractWithMeta<T, TMeta>(payload);
  },

  async put<T>(
    path: string,
    body: unknown,
    options: ApiRequestOptions
  ): Promise<T> {
    const { payload } = await performFetch("PUT", path, body, options);
    return extractData(payload) as T;
  },

  async delete<T = undefined>(
    path: string,
    options: ApiRequestOptions
  ): Promise<T> {
    const { payload } = await performFetch("DELETE", path, undefined, options);
    return extractData(payload) as T;
  },
};
