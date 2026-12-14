"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type {
  ActionResult,
  PaginatedResult,
  PaginationMeta,
} from "@/types/http.types";

export interface UseMobileInfiniteListParams<T extends { id: number }> {
  initialItems: T[];
  initialMeta: PaginationMeta;
  resetKey: string;
  fetchPage: (page: number) => Promise<ActionResult<PaginatedResult<T>>>;
}

export interface UseMobileInfiniteListResult<T> {
  items: T[];
  hasMore: boolean;
  isLoadingMore: boolean;
  error: string | null;
  total: number;
  loadedCount: number;
  loadMore: () => Promise<void>;
}

interface ExtraPageState<T> {
  scopeKey: string;
  items: T[];
  lastLoadedPage: number;
  lastPage: number;
  total: number;
  error: string | null;
}

function mergeUniqueById<T extends { id: number }>(
  base: readonly T[],
  incoming: readonly T[]
): T[] {
  if (incoming.length === 0) return [...base];
  const seen = new Set<number>();
  const result: T[] = [];
  for (const item of base) {
    if (!seen.has(item.id)) {
      seen.add(item.id);
      result.push(item);
    }
  }
  for (const item of incoming) {
    if (!seen.has(item.id)) {
      seen.add(item.id);
      result.push(item);
    }
  }
  return result;
}

/** Appends paginated pages on mobile while auto-resetting whenever server items or filters change. */
export function useMobileInfiniteList<T extends { id: number }>({
  initialItems,
  initialMeta,
  resetKey,
  fetchPage,
}: UseMobileInfiniteListParams<T>): UseMobileInfiniteListResult<T> {
  const initialSignature = initialItems.map((item) => item.id).join(",");
  const scopeKey = `${resetKey}|${initialMeta.current_page}|${initialMeta.per_page}|${initialMeta.total}|${initialSignature}`;

  const scopeKeyRef = useRef(scopeKey);
  const inFlightRef = useRef(false);
  const [extraState, setExtraState] = useState<ExtraPageState<T> | null>(null);
  const [isLoadingMore, setIsLoadingMore] = useState(false);

  useEffect(() => {
    scopeKeyRef.current = scopeKey;
    inFlightRef.current = false;
  }, [scopeKey]);

  const activeExtra =
    extraState?.scopeKey === scopeKey ? extraState : null;

  const items = useMemo(
    () => mergeUniqueById(initialItems, activeExtra?.items ?? []),
    [initialItems, activeExtra?.items]
  );

  const currentPage = activeExtra?.lastLoadedPage ?? initialMeta.current_page;
  const lastPage = activeExtra?.lastPage ?? initialMeta.last_page;
  const total = activeExtra?.total ?? initialMeta.total;
  const error = activeExtra?.error ?? null;
  const hasMore = currentPage < lastPage;

  const loadMore = useCallback(async (): Promise<void> => {
    if (inFlightRef.current || !hasMore) return;
    inFlightRef.current = true;
    setIsLoadingMore(true);

    const targetPage = currentPage + 1;
    const requestScope = scopeKey;
    const priorItems = activeExtra?.items ?? [];

    try {
      const result = await fetchPage(targetPage);
      if (scopeKeyRef.current !== requestScope) return;

      if (!result.success) {
        setExtraState({
          scopeKey: requestScope,
          items: priorItems,
          lastLoadedPage: currentPage,
          lastPage,
          total,
          error: result.message,
        });
        return;
      }

      setExtraState({
        scopeKey: requestScope,
        items: mergeUniqueById(priorItems, result.data.data),
        lastLoadedPage: result.data.meta.current_page,
        lastPage: result.data.meta.last_page,
        total: result.data.meta.total,
        error: null,
      });
    } catch {
      if (scopeKeyRef.current !== requestScope) return;
      setExtraState({
        scopeKey: requestScope,
        items: priorItems,
        lastLoadedPage: currentPage,
        lastPage,
        total,
        error: "Gagal memuat data tambahan.",
      });
    } finally {
      if (scopeKeyRef.current === requestScope) {
        setIsLoadingMore(false);
      }
      inFlightRef.current = false;
    }
  }, [activeExtra?.items, currentPage, fetchPage, hasMore, lastPage, scopeKey, total]);

  return {
    items,
    hasMore,
    isLoadingMore,
    error,
    total,
    loadedCount: items.length,
    loadMore,
  };
}
