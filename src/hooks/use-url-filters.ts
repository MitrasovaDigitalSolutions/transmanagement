"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback } from "react";

export function useUrlFilters(): {
  searchParams: URLSearchParams;
  updateFilters: (
    updates: Record<string, string | number | null | undefined>,
    options?: { resetPage?: boolean }
  ) => void;
} {
  const router = useRouter();
  const pathname = usePathname();
  const readonlyParams = useSearchParams();

  const updateFilters = useCallback(
    (
      updates: Record<string, string | number | null | undefined>,
      options?: { resetPage?: boolean }
    ) => {
      const next = new URLSearchParams(readonlyParams.toString());

      for (const [key, val] of Object.entries(updates)) {
        if (val === null || val === undefined || val === "") {
          next.delete(key);
        } else {
          next.set(key, String(val));
        }
      }

      if (options?.resetPage !== false && !("page" in updates)) {
        next.delete("page");
      }

      const qs = next.toString();
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    },
    [pathname, readonlyParams, router]
  );

  return {
    searchParams: new URLSearchParams(readonlyParams.toString()),
    updateFilters,
  };
}
