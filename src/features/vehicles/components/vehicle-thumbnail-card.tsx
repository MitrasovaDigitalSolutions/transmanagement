"use client";

import { Bus, Image as ImageIcon } from "lucide-react";
import { AttachmentUploader } from "@/components/domain/attachment-uploader";
import { SmartImage } from "@/components/shared/smart-image";
import { SectionCard } from "@/components/ui/section-card";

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
    <SectionCard
      title="Cover Utama"
      subtitle="Foto sampul unit pada daftar & jadwal publik"
      icon={ImageIcon}
    >
      <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl border border-border bg-muted">
        {thumbUrl ? (
          <SmartImage
            src={thumbUrl}
            alt={vehicleName}
            fill
            sizes="(max-width: 1024px) 100vw, 400px"
            className="object-cover"
          />
        ) : (
          <div className="flex size-full flex-col items-center justify-center gap-1.5 text-muted-foreground">
            <Bus className="size-7 opacity-50" />
            <span className="text-xs">Belum ada cover</span>
          </div>
        )}
      </div>

      {canUpdate ? (
        <AttachmentUploader
          endpoint={`/api/uploads/vehicles/${vehicleId}/attachments`}
          category="thumbnail"
          showMetadataFields={false}
          compact
          submitLabel={thumbUrl ? "Ganti Cover" : "Unggah Cover"}
          onSuccess={onUploaded}
        />
      ) : null}
    </SectionCard>
  );
}
