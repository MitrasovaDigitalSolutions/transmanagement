"use client";

import { useRouter } from "next/navigation";
import { cancelBookingAction, settleBookingAction } from "@/features/schedules/actions/bookings.actions";
import { useCrudMutation } from "@/hooks/use-crud-mutation";
import { useDeleteConfirm } from "@/hooks/use-delete-confirm";
import { queryKeys } from "@/lib/query-keys";
import type { Booking } from "@/types/domain.types";

const INVALIDATE_KEYS = [
  queryKeys.bookings.all,
  queryKeys.schedules.all,
  queryKeys.dashboard.all,
];

export interface UseBookingQuickActionsResult {
  cancelConfirm: ReturnType<typeof useDeleteConfirm<Booking>>;
  settleConfirm: ReturnType<typeof useDeleteConfirm<Booking>>;
  cancelMutation: ReturnType<typeof useCrudMutation<number, undefined>>;
  settleMutation: ReturnType<typeof useCrudMutation<number, Booking>>;
}

export function useBookingQuickActions(
  onCompleted?: () => void
): UseBookingQuickActionsResult {
  const router = useRouter();
  const cancelConfirm = useDeleteConfirm<Booking>();
  const settleConfirm = useDeleteConfirm<Booking>();

  const cancelMutation = useCrudMutation({
    mutationFn: (id: number) => cancelBookingAction(id),
    invalidateKeys: INVALIDATE_KEYS,
    onSuccess: () => {
      cancelConfirm.close();
      router.refresh();
      onCompleted?.();
    },
    onError: () => {
      cancelConfirm.close();
    },
  });

  const settleMutation = useCrudMutation({
    mutationFn: (id: number) => settleBookingAction(id),
    invalidateKeys: INVALIDATE_KEYS,
    onSuccess: () => {
      settleConfirm.close();
      router.refresh();
      onCompleted?.();
    },
    onError: () => {
      settleConfirm.close();
    },
  });

  return { cancelConfirm, settleConfirm, cancelMutation, settleMutation };
}
