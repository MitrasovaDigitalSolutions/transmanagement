import { Skeleton } from "@/components/ui/skeleton";

/** Loading skeleton aligned with the 4-KPI strip and 4:3 desktop table/chart layout. */
export function ReportSkeleton(): React.JSX.Element {
  return (
    <div className="space-y-4" aria-label="Memuat laporan">
      <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
        {Array.from({ length: 4 }, (_, index) => (
          <Skeleton key={index} className="h-20 rounded-2xl" />
        ))}
      </div>
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-6">
        <Skeleton className="h-72 rounded-2xl xl:col-span-4" />
        <Skeleton className="h-72 rounded-2xl xl:col-span-2" />
      </div>
    </div>
  );
}
