import "server-only";
import { serverEnv } from "@/config/server-env";
import { ApiError } from "@/lib/api-error";
import { getAppSession } from "@/lib/auth/auth";
import { apiClient, type QueryParamValue } from "@/lib/http/api-client";
import type { ApiMetaResult, PaginatedResult } from "@/types/http.types";

interface RequestConfig {
  query?: Record<string, QueryParamValue>;
  headers?: Record<string, string>;
  token?: string;
  signal?: AbortSignal;
}

async function resolveToken(overrideToken?: string): Promise<string> {
  if (overrideToken) {
    return overrideToken;
  }
  const session = await getAppSession();
  if (!session?.accessToken) {
    throw new ApiError(401, "Sesi tidak ditemukan. Silakan login kembali.");
  }
  return session.accessToken;
}

export const serverApi = {
  async get<T>(path: string, config?: RequestConfig): Promise<T> {
    const token = await resolveToken(config?.token);
    return apiClient.get<T>(path, {
      baseUrl: serverEnv.API_URL,
      token,
      query: config?.query,
      headers: config?.headers,
      signal: config?.signal,
    });
  },

  async getPaginated<T>(
    path: string,
    config?: RequestConfig
  ): Promise<PaginatedResult<T>> {
    const token = await resolveToken(config?.token);
    return apiClient.getPaginated<T>(path, {
      baseUrl: serverEnv.API_URL,
      token,
      query: config?.query,
      headers: config?.headers,
      signal: config?.signal,
    });
  },

  async getWithMeta<T, TMeta>(
    path: string,
    config?: RequestConfig
  ): Promise<ApiMetaResult<T, TMeta>> {
    const token = await resolveToken(config?.token);
    return apiClient.getWithMeta<T, TMeta>(path, {
      baseUrl: serverEnv.API_URL,
      token,
      query: config?.query,
      headers: config?.headers,
      signal: config?.signal,
    });
  },

  async post<T>(
    path: string,
    body: unknown,
    config?: RequestConfig
  ): Promise<T> {
    const token = await resolveToken(config?.token);
    return apiClient.post<T>(path, body, {
      baseUrl: serverEnv.API_URL,
      token,
      query: config?.query,
      headers: config?.headers,
      signal: config?.signal,
    });
  },

  async postWithMeta<T, TMeta>(
    path: string,
    body: unknown,
    config?: RequestConfig
  ): Promise<ApiMetaResult<T, TMeta>> {
    const token = await resolveToken(config?.token);
    return apiClient.postWithMeta<T, TMeta>(path, body, {
      baseUrl: serverEnv.API_URL,
      token,
      query: config?.query,
      headers: config?.headers,
      signal: config?.signal,
    });
  },

  async put<T>(
    path: string,
    body: unknown,
    config?: RequestConfig
  ): Promise<T> {
    const token = await resolveToken(config?.token);
    return apiClient.put<T>(path, body, {
      baseUrl: serverEnv.API_URL,
      token,
      query: config?.query,
      headers: config?.headers,
      signal: config?.signal,
    });
  },

  async delete<T = undefined>(
    path: string,
    config?: RequestConfig
  ): Promise<T> {
    const token = await resolveToken(config?.token);
    return apiClient.delete<T>(path, {
      baseUrl: serverEnv.API_URL,
      token,
      query: config?.query,
      headers: config?.headers,
      signal: config?.signal,
    });
  },
};
