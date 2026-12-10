"use client";

import { Images, Trash2 } from "lucide-react";
import { AttachmentUploader } from "@/components/domain/attachment-uploader";
import { ConfirmDialog } from "@/components/feedback/confirm-dialog";
import { SmartImage } from "@/components/shared/smart-image";
import { Button } from "@/components/ui/button";
import { SectionCard } from "@/components/ui/section-card";
import { useCrudMutation } from "@/hooks/use-crud-mutation";
import { useDeleteConfirm } from "@/hooks/use-delete-confirm";
import { deleteAttachmentAction } from "@/lib/actions/attachment.actions";
import { queryKeys } from "@/lib/query-keys";
import { useAuth } from "@/providers/auth-provider";
import type { Attachment } from "@/types/domain.types";
import { toStorageProxyUrl } from "@/utils/media";

interface VehiclePhotosCardProps {
  vehicleId: number;
  vehicleName: string;
  photos: Attachment[];
  canUpdate: boolean;
  onChanged: () => void;
}

function renderPhotoTile(params: {
  photo: Attachment;
  vehicleName: string;
  canDelete: boolean;
  onRequestDelete: (photo: Attachment) => void;
}): React.JSX.Element {
  const { photo, vehicleName, canDelete, onRequestDelete } = params;
  const src = toStorageProxyUrl(photo.url);

  return (
    <div
      key={photo.id}
      className="overflow-hidden rounded-xl border border-border bg-card shadow-2xs"
    >
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-muted">
        {src ? (
          <SmartImage
            src={src}
            alt={photo.label ?? vehicleName}
            fill
            sizes="(max-width: 768px) 45vw, 180px"
            className="object-cover"
          />
        ) : (
          <div className="flex size-full items-center justify-center text-muted-foreground">
            <Images className="size-5 opacity-50" />
          </div>
        )}
      </div>

      {canDelete ? (
        <div className="flex items-center justify-between gap-1.5 border-t border-border/70 bg-muted/25 px-2 py-1">
          <span className="min-w-0 truncate text-[10px] font-medium text-muted-foreground">
            {photo.label ?? photo.original_name}
          </span>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            aria-label={`Hapus foto ${photo.original_name}`}
            onClick={() => {
              onRequestDelete(photo);
            }}
            className="h-6 shrink-0 gap-1 rounded-md px-1.5 text-[10px] font-semibold text-rose-600 hover:bg-rose-500/15 hover:text-rose-700 dark:text-rose-400"
          >
            <Trash2 className="size-3" />
            <span>Hapus</span>
          </Button>
        </div>
      ) : null}
    </div>
  );
}

export function VehiclePhotosCard({
  vehicleId,
  vehicleName,
  photos,
  canUpdate,
  onChanged,
}: VehiclePhotosCardProps): React.JSX.Element {
  const { can } = useAuth();
  const canDelete = can("media.delete");
  const deleteConfirm = useDeleteConfirm<Attachment>();

  const deleteMutation = useCrudMutation({
    mutationFn: (id: number) =>
      deleteAttachmentAction(id, [`/vehicles/${vehicleId}`]),
    invalidateKeys: [queryKeys.vehicles.detail(vehicleId), queryKeys.media.all],
    onSuccess: () => {
      deleteConfirm.close();
      onChanged();
    },
    onError: () => {
      deleteConfirm.close();
    },
  });

  return (
    <SectionCard
      title="Galeri Foto Armada"
      subtitle="Foto tambahan tampil di galeri publik tanpa menimpa cover"
      icon={Images}
      action={
        <span className="rounded-full bg-muted px-2 py-0.5 text-[11px] font-bold text-foreground tabular-nums">
          {photos.length}
        </span>
      }
    >
      {photos.length > 0 ? (
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {photos.map((photo) =>
            renderPhotoTile({
              photo,
              vehicleName,
              canDelete,
              onRequestDelete: deleteConfirm.requestDelete,
            })
          )}
        </div>
      ) : (
        <div className="rounded-xl border border-dashed border-border bg-muted/30 px-3 py-4 text-center text-xs text-muted-foreground">
          Belum ada foto tambahan untuk armada ini.
        </div>
      )}

      {canUpdate ? (
        <div className="border-t border-border/70 pt-3">
          <AttachmentUploader
            endpoint={`/api/uploads/vehicles/${vehicleId}/attachments`}
            category="photo"
            showMetadataFields={false}
            compact
            submitLabel="Tambah Foto Armada"
            onSuccess={onChanged}
          />
        </div>
      ) : null}

      <ConfirmDialog
        open={deleteConfirm.isOpen}
        onOpenChange={deleteConfirm.setOpen}
        title="Hapus Foto Armada?"
        description={`Foto "${deleteConfirm.target?.original_name ?? ""}" akan dihapus permanen dari galeri unit.`}
        isLoading={deleteMutation.isPending}
        onConfirm={() => {
          if (deleteConfirm.target) {
            deleteMutation.mutate(deleteConfirm.target.id);
          }
        }}
      />
    </SectionCard>
  );
}
