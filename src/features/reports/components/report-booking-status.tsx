import type { BookingStatus } from "@/types/domain.types";

export function ReportBookingStatus({
  status,
}: {
  status: BookingStatus;
}): React.JSX.Element {
  const isConfirmed = status === "confirmed";
  return (
    <span
      className={
        isConfirmed
          ? "rounded-full bg-emerald-500/10 px-2 py-0.5 text-[10px] font-bold text-emerald-700 dark:text-emerald-300"
          : "rounded-full bg-rose-500/10 px-2 py-0.5 text-[10px] font-bold text-rose-700 dark:text-rose-300"
      }
    >
      {isConfirmed ? "Terkonfirmasi" : "Dibatalkan"}
    </span>
  );
}
