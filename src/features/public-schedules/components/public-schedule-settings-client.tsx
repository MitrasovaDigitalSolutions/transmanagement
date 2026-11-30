"use client";

import { Users } from "lucide-react";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { updatePublicScheduleSettingsAction } from "@/features/public-schedules/actions/public-schedules.actions";
import { PublicScheduleEmbedCard } from "@/features/public-schedules/components/public-schedule-embed-card";
import { useCrudMutation } from "@/hooks/use-crud-mutation";
import { queryKeys } from "@/lib/query-keys";
import type { PublicScheduleSetting } from "@/types/domain.types";

interface PublicScheduleSettingsClientProps {
  initialSetting: PublicScheduleSetting;
}

export function PublicScheduleSettingsClient({
  initialSetting,
}: PublicScheduleSettingsClientProps): React.JSX.Element {
  const [showCrew, setShowCrew] = useState(initialSetting.show_crew);

  const mutation = useCrudMutation<boolean, PublicScheduleSetting>({
    mutationFn: (nextShowCrew) =>
      updatePublicScheduleSettingsAction(nextShowCrew),
    invalidateKeys: [queryKeys.publicSchedules.all],
    onSuccess: (data) => {
      setShowCrew(data.show_crew);
    },
    onError: (_res, variables) => {
      setShowCrew(!variables);
    },
  });

  const handleToggle = (checked: boolean): void => {
    setShowCrew(checked);
    mutation.mutate(checked);
  };

  return (
    <div className="space-y-4">
      <Card className="rounded-2xl border border-border bg-card p-5 shadow-2xs">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <Users className="size-4 text-primary" />
              <Label
                htmlFor="public-show-crew-switch"
                className="text-sm font-extrabold text-foreground"
              >
                Tampilkan Nama Crew di Jadwal Publik
              </Label>
              <Badge variant={showCrew ? "info" : "secondary"}>
                {showCrew ? "Crew Ditampilkan" : "Crew Disembunyikan"}
              </Badge>
            </div>
            <p className="max-w-2xl text-xs leading-relaxed text-muted-foreground">
              Jika diaktifkan, pengunjung halaman publik dapat melihat nama
              driver dan kondektur yang bertugas. Data sensitif (nomor HP, NIK,
              SIM, alamat, dan catatan internal) tetap disembunyikan secara
              otomatis.
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-3 self-start sm:self-center">
            <span className="text-xs font-semibold text-muted-foreground">
              {showCrew ? "Aktif" : "Nonaktif"}
            </span>
            <Switch
              id="public-show-crew-switch"
              checked={showCrew}
              disabled={mutation.isPending}
              onCheckedChange={handleToggle}
            />
          </div>
        </div>
      </Card>

      <PublicScheduleEmbedCard />
    </div>
  );
}
