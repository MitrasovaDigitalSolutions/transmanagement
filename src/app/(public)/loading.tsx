import { Skeleton } from "@/components/ui/skeleton";

export default function PublicScheduleLoading(): React.JSX.Element {
  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card">
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-3.5 sm:px-6">
          <div className="flex items-center gap-2.5">
            <Skeleton className="size-9 rounded-xl" />
            <div className="space-y-1">
              <Skeleton className="h-3 w-36" />
              <Skeleton className="h-2.5 w-28" />
            </div>
          </div>
          <Skeleton className="h-8 w-24 rounded-lg" />
        </div>
      </header>
      <main className="mx-auto max-w-5xl space-y-3 px-3.5 py-4 sm:px-6">
        <Skeleton className="h-10 w-full rounded-xl" />
        <Skeleton className="h-72 w-full rounded-2xl" />
        <div className="grid gap-2 sm:grid-cols-2">
          <Skeleton className="h-20 rounded-xl" />
          <Skeleton className="h-20 rounded-xl" />
        </div>
      </main>
    </div>
  );
}
