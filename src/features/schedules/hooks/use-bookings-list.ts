"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import type { OptionItem } from "@/components/ui/input-option";
import {
  bulkSettleBookingsAction,
  cancelBookingAction,
  settleBookingAction,
} from "@/features/schedules/actions/bookings.actions";
import { isBookingLockedByPaid } from "@/features/schedules/utils/booking-helpers";
import { useCrudMutation } from "@/hooks/use-crud-mutation";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { useDeleteConfirm } from "@/hooks/use-delete-confirm";
import { useUrlFilters } from "@/hooks/use-url-filters";
import { queryKeys } from "@/lib/query-keys";
import { useAuth } from "@/providers/auth-provider";
import type { Booking, Crew, Vehicle } from "@/types/domain.types";

const INVALIDATE_KEYS = [
  queryKeys.bookings.all,
  queryKeys.schedules.all,
  queryKeys.dashboard.all,
];

interface UseBookingsListParams {
  vehicles: Vehicle[];
  crews: Crew[];
  initialSearch: string;
}

export interface UseBookingsListResult {
  router: ReturnType<typeof useRouter>;
  updateFilters: ReturnType<typeof useUrlFilters>["updateFilters"];
  canCreate: boolean;
  canUpdate: boolean;
  canDelete: boolean;
  searchInput: string;
  setSearchInput: (val: string) => void;
  detailBooking: Booking | null;
  detailOpen: boolean;
  setDetailOpen: (open: boolean) => void;
  formOpen: boolean;
  setFormOpen: (open: boolean) => void;
  editingBooking: Booking | null;
  selectedIds: number[];
  setSelectedIds: (ids: number[]) => void;
  selectedSet: Set<number>;
  toggleSelect: (id: number) => void;
  confirmBulkSettle: boolean;
  setConfirmBulkSettle: (open: boolean) => void;
  cancelConfirm: ReturnType<typeof useDeleteConfirm<Booking>>;
  settleConfirm: ReturnType<typeof useDeleteConfirm<Booking>>;
  cancelMutation: ReturnType<typeof useCrudMutation<number, undefined>>;
  settleMutation: ReturnType<typeof useCrudMutation<number, Booking>>;
  bulkSettleMutation: ReturnType<
    typeof useCrudMutation<number[], { settled: number; alreadyPaid: number; total: number }>
  >;
  vehicleOptions: OptionItem[];
  marketingOptions: OptionItem[];
  handleSortChange: (val: string) => void;
  openCreate: () => void;
  openDetail: (b: Booking) => void;
  openEdit: (b: Booking) => void;
}

export function useBookingsList({
  vehicles,
  crews,
  initialSearch,
}: UseBookingsListParams): UseBookingsListResult {
  const router = useRouter();
  const { can } = useAuth();
  const { updateFilters } = useUrlFilters();
  const [searchInput, setSearchInput] = useState(initialSearch);
  const debouncedSearch = useDebouncedValue(searchInput, 300);

  const [detailBooking, setDetailBooking] = useState<Booking | null>(null);
  const [detailOpen, setDetailOpen] = useState(false);
  const [formOpen, setFormOpen] = useState(false);
  const [editingBooking, setEditingBooking] = useState<Booking | null>(null);
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [confirmBulkSettle, setConfirmBulkSettle] = useState(false);
  const cancelConfirm = useDeleteConfirm<Booking>();
  const settleConfirm = useDeleteConfirm<Booking>();

  useEffect(() => {
    if (debouncedSearch !== initialSearch) updateFilters({ q: debouncedSearch });
  }, [debouncedSearch, initialSearch, updateFilters]);

  const cancelMutation = useCrudMutation({
    mutationFn: (id: number) => cancelBookingAction(id),
    invalidateKeys: INVALIDATE_KEYS,
    onSuccess: () => { cancelConfirm.close(); router.refresh(); },
    onError: () => { cancelConfirm.close(); },
  });

  const settleMutation = useCrudMutation({
    mutationFn: (id: number) => settleBookingAction(id),
    invalidateKeys: INVALIDATE_KEYS,
    onSuccess: () => { settleConfirm.close(); router.refresh(); },
    onError: () => { settleConfirm.close(); },
  });

  const bulkSettleMutation = useCrudMutation({
    mutationFn: (ids: number[]) => bulkSettleBookingsAction(ids),
    invalidateKeys: INVALIDATE_KEYS,
    onSuccess: () => { setConfirmBulkSettle(false); setSelectedIds([]); router.refresh(); },
    onError: () => { setConfirmBulkSettle(false); },
  });

  const toggleSelect = useCallback((id: number) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  }, []);

  const vehicleOptions = useMemo<OptionItem[]>(
    () => [
      { value: "", label: "Semua Armada" },
      ...vehicles.map((v) => ({ value: String(v.id), label: v.name })),
    ],
    [vehicles]
  );

  const marketingOptions = useMemo<OptionItem[]>(
    () => [
      { value: "", label: "Semua Marketing" },
      ...crews.map((c) => ({ value: String(c.id), label: c.name })),
    ],
    [crews]
  );

  const handleSortChange = (val: string): void => {
    const [sort, direction] = val.split(":");
    updateFilters({ sort: sort || "start_date", direction: direction || "desc" });
  };

  return {
    router,
    updateFilters,
    canCreate: can("bookings.create"),
    canUpdate: can("bookings.update"),
    canDelete: can("bookings.delete"),
    searchInput,
    setSearchInput,
    detailBooking,
    detailOpen,
    setDetailOpen,
    formOpen,
    setFormOpen,
    editingBooking,
    selectedIds,
    setSelectedIds,
    selectedSet: useMemo(() => new Set(selectedIds), [selectedIds]),
    toggleSelect,
    confirmBulkSettle,
    setConfirmBulkSettle,
    cancelConfirm,
    settleConfirm,
    cancelMutation,
    settleMutation,
    bulkSettleMutation,
    vehicleOptions,
    marketingOptions,
    handleSortChange,
    openCreate: (): void => { setEditingBooking(null); setFormOpen(true); },
    openDetail: (b: Booking): void => { setDetailBooking(b); setDetailOpen(true); },
    openEdit: (b: Booking): void => {
      if (isBookingLockedByPaid(b)) return;
      setEditingBooking(b);
      setFormOpen(true);
    },
  };
}
