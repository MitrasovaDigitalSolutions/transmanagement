"use client";

import { Bus } from "lucide-react";
import { AttachmentUploader } from "@/components/domain/attachment-uploader";
import { SmartImage } from "@/components/shared/smart-image";
import { Card } from "@/components/ui/card";

interface VehicleThumbnailCardProps {
  vehicleId: number;
  vehicleName: string;
  thumbUrl: string | null;
  canUpdate: boolean;
  onUploaded: () => void;
}

export function VehicleThumbnailCard({
  vehicleId,
  vehicleName,
  thumbUrl,
  canUpdate,
  onUploaded,
}: VehicleThumbnailCardProps): React.JSX.Element {
  return (
    <Card className="space-y-4 rounded-2xl border border-border bg-card p-5 shadow-2xs">
      <div>
        <h3 className="text-sm font-bold text-foreground">Foto Thumbnail Unit</h3>
        <p className="text-[11px] text-muted-foreground">
          Foto baru otomatis menggantikan foto thumbnail lama.
        </p>
      </div>

      <div className="relative aspect-4/3 w-full overflow-hidden rounded-xl border border-border bg-muted">
        {thumbUrl ? (
          <SmartImage
            src={thumbUrl}
            alt={vehicleName}
            fill
            className="object-cover"
          />
        ) : (
          <div className="flex size-full flex-col items-center justify-center gap-2 text-muted-foreground">
            <Bus className="size-8 opacity-50" />
            <span className="text-xs">Belum ada foto unit</span>
          </div>
        )}
      </div>

      {canUpdate ? (
        <AttachmentUploader
          endpoint={`/api/uploads/vehicles/${vehicleId}/attachments`}
          category="thumbnail"
          showMetadataFields={false}
          submitLabel={thumbUrl ? "Ganti Thumbnail" : "Unggah Thumbnail"}
          onSuccess={onUploaded}
        />
      ) : null}
    </Card>
  );
}
