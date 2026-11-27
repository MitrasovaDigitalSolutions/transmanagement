import { Skeleton } from "@/components/ui/skeleton";

export default function AppRouteLoading(): React.JSX.Element {
  return (
    <div className="space-y-6">
      <div className="space-y-2 border-b border-border pb-4">
        <Skeleton className="h-7 w-56 rounded-lg" />
        <Skeleton className="h-4 w-80 max-w-full rounded-lg" />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }, (_, idx) => (
          <Skeleton key={idx} className="h-22 w-full rounded-xl" />
        ))}
      </div>

      <Skeleton className="h-72 w-full rounded-2xl" />
    </div>
  );
}
