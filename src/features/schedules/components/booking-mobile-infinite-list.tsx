"use client";

import { useCallback } from "react";
import { InfiniteScrollSentinel } from "@/components/ui/infinite-scroll-sentinel";
import { fetchBookingsPageAction } from "@/features/schedules/actions/bookings.actions";
import { BookingMobileCards } from "@/features/schedules/components/booking-mobile-cards";
import { useMobileInfiniteList } from "@/hooks/use-mobile-infinite-list";
import type { Booking, BookingStatus } from "@/types/domain.types";
import type { PaginationMeta } from "@/types/http.types";

interface BookingMobileInfiniteListProps {
  bookings: Booking[];
  meta: PaginationMeta;
  initialSearch: string;
  initialStatus: string;
  initialVehicleId: string;
  initialMarketingId: string;
  initialSortKey: string;
  selectedIds?: Set<number>;
  onToggleSelect?: (id: number) => void;
  onSelect: (booking: Booking) => void;
}

/** Mobile booking list with automatic IntersectionObserver infinite scroll pagination. */
export function BookingMobileInfiniteList({
  bookings,
  meta,
  initialSearch,
  initialStatus,
  initialVehicleId,
  initialMarketingId,
  initialSortKey,
  selectedIds,
  onToggleSelect,
  onSelect,
}: BookingMobileInfiniteListProps): React.JSX.Element {
  const fetchNextPage = useCallback(
    (page: number) => {
      const [rawSort, rawDir] = initialSortKey.split(":");
      const sort: "start_date" | "created_at" =
        rawSort === "created_at" ? "created_at" : "start_date";
      const direction: "asc" | "desc" = rawDir === "asc" ? "asc" : "desc";
      const status: BookingStatus | undefined =
        initialStatus === "confirmed" || initialStatus === "cancelled"
          ? initialStatus
          : undefined;

      return fetchBookingsPageAction({
        q: initialSearch || undefined,
        status,
        vehicleId: initialVehicleId ? Number(initialVehicleId) : null,
        marketingId: initialMarketingId ? Number(initialMarketingId) : null,
        sort,
        direction,
        page,
        perPage: meta.per_page,
      });
    },
    [
      initialMarketingId,
      initialSearch,
      initialSortKey,
      initialStatus,
      initialVehicleId,
      meta.per_page,
    ]
  );

  const mobileList = useMobileInfiniteList<Booking>({
    initialItems: bookings,
    initialMeta: meta,
    resetKey: `${initialSearch}|${initialStatus}|${initialVehicleId}|${initialMarketingId}|${initialSortKey}`,
    fetchPage: fetchNextPage,
  });

  return (
    <div className="space-y-2 md:hidden">
      <BookingMobileCards
        bookings={mobileList.items}
        selectedIds={selectedIds}
        onToggleSelect={onToggleSelect}
        onSelect={onSelect}
      />
      <InfiniteScrollSentinel
        hasMore={mobileList.hasMore}
        isLoading={mobileList.isLoadingMore}
        error={mobileList.error}
        loadedCount={mobileList.loadedCount}
        totalCount={mobileList.total}
        itemLabel="booking"
        onLoadMore={() => {
          void mobileList.loadMore();
        }}
      />
    </div>
  );
}
