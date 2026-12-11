import { Skeleton } from "@/components/ui/skeleton";

export function ReportSkeleton(): React.JSX.Element {
  return (
    <div className="space-y-2.5" aria-label="Memuat laporan">
      <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
        {Array.from({ length: 4 }, (_, index) => (
          <Skeleton key={index} className="h-14 rounded-xl" />
        ))}
      </div>
      {Array.from({ length: 4 }, (_, index) => (
        <Skeleton key={index} className="h-24 rounded-xl" />
      ))}
    </div>
  );
}
