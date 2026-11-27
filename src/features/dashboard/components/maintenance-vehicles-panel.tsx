import { Wrench } from "lucide-react";
import Link from "next/link";
import { ScheduleStatusBadge } from "@/components/domain/schedule-status-badge";
import { Card } from "@/components/ui/card";
import type { DailyScheduleItem } from "@/types/domain.types";

interface MaintenanceVehiclesPanelProps {
  items: DailyScheduleItem[];
  hasError: boolean;
}

export function MaintenanceVehiclesPanel({
  items,
  hasError,
}: MaintenanceVehiclesPanelProps): React.JSX.Element {
  return (
    <Card className="rounded-2xl border border-border bg-card p-5 shadow-2xs">
      <div className="mb-4 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="flex size-8 items-center justify-center rounded-lg bg-amber-500/15 text-amber-600 dark:text-amber-400">
            <Wrench className="size-4" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-foreground">
              Unit Perawatan / Libur Hari Ini
            </h2>
            <p className="text-[11px] text-muted-foreground">
              Armada yang tidak beroperasi hari ini
            </p>
          </div>
        </div>
        <Link
          href="/schedules/daily"
          className="text-xs font-semibold text-primary hover:underline"
        >
          Lihat Semua
        </Link>
      </div>

      {hasError ? (
        <p className="text-xs text-rose-500">
          Gagal memuat data jadwal hari ini.
        </p>
      ) : null}

      {!hasError && items.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border bg-muted/40 px-4 py-6 text-center text-xs text-muted-foreground">
          Semua kendaraan siap atau sedang bertugas hari ini.
        </div>
      ) : null}

      {!hasError && items.length > 0 ? (
        <div className="space-y-2.5">
          {items.map((item) => (
            <Link
              key={item.vehicle.id}
              href={`/vehicles/${item.vehicle.id}`}
              className="flex items-center justify-between gap-3 rounded-xl border border-border bg-muted/30 p-3 transition-colors hover:border-primary/40 hover:bg-muted/60"
            >
              <div className="min-w-0">
                <p className="truncate text-xs font-bold text-foreground">
                  {item.vehicle.code} · {item.vehicle.name}
                </p>
                <p className="truncate text-[11px] text-muted-foreground">
                  {item.vehicle.plate_number}
                  {item.schedule?.notes ? ` · ${item.schedule.notes}` : ""}
                </p>
              </div>
              <ScheduleStatusBadge status={item.status} />
            </Link>
          ))}
        </div>
      ) : null}
    </Card>
  );
}
