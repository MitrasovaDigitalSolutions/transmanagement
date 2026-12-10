"use client";

import { AlertTriangle, FileText } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { AttachmentUploader } from "@/components/domain/attachment-uploader";
import { DocumentTable } from "@/components/domain/document-table";
import { ConfirmDialog } from "@/components/feedback/confirm-dialog";
import { SectionCard } from "@/components/ui/section-card";
import { deleteVehicleAction } from "@/features/vehicles/actions/vehicles.actions";
import { VehicleForm } from "@/features/vehicles/components/vehicle-form";
import { VehicleInfoCard } from "@/features/vehicles/components/vehicle-info-card";
import { VehiclePhotosCard } from "@/features/vehicles/components/vehicle-photos-card";
import { VehicleThumbnailCard } from "@/features/vehicles/components/vehicle-thumbnail-card";
import { useCrudMutation } from "@/hooks/use-crud-mutation";
import { queryKeys } from "@/lib/query-keys";
import { useAuth } from "@/providers/auth-provider";
import type { Vehicle, VehicleType } from "@/types/domain.types";
import { getExpiryState } from "@/utils/date";
import { toStorageProxyUrl } from "@/utils/media";

interface VehicleDetailClientProps {
  vehicle: Vehicle;
  vehicleTypes: VehicleType[];
}

export function VehicleDetailClient({
  vehicle,
  vehicleTypes,
}: VehicleDetailClientProps): React.JSX.Element {
  const router = useRouter();
  const { can } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const canUpdate = can("vehicles.update");
  const canDelete = can("vehicles.delete");
  const canViewMedia = can("media.view");

  const documents = (vehicle.attachments ?? []).filter(
    (att) => att.category === "document"
  );
  const photos = (vehicle.attachments ?? []).filter(
    (att) => att.category === "photo"
  );
  const hasExpiringDocs = documents.some((doc) => {
    const state = getExpiryState(doc.expires_at);
    return state === "expired" || state === "soon";
  });
  const thumbUrl = toStorageProxyUrl(vehicle.thumbnail_url);

  const deleteMutation = useCrudMutation({
    mutationFn: () => deleteVehicleAction(vehicle.id),
    invalidateKeys: [queryKeys.vehicles.all],
    onSuccess: () => {
      router.push("/vehicles");
    },
    onError: () => {
      setConfirmDelete(false);
    },
  });

  return (
    <div className="space-y-4">
      {hasExpiringDocs ? (
        <div className="flex items-center gap-2 rounded-2xl border border-amber-500/30 bg-amber-500/10 px-3.5 py-2.5 text-xs font-medium text-amber-800 dark:text-amber-200">
          <AlertTriangle className="size-4 shrink-0 text-amber-600 dark:text-amber-400" />
          <span>
            Ada dokumen kendaraan yang sudah kedaluwarsa atau habis dalam 30 hari ke depan.
          </span>
        </div>
      ) : null}

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-7">
          {isEditing && canUpdate ? (
            <VehicleForm
              vehicle={vehicle}
              vehicleTypes={vehicleTypes}
              onSaved={() => {
                setIsEditing(false);
                router.refresh();
              }}
              onCancel={() => {
                setIsEditing(false);
              }}
            />
          ) : (
            <VehicleInfoCard
              vehicle={vehicle}
              canUpdate={canUpdate}
              canDelete={canDelete}
              onEdit={() => {
                setIsEditing(true);
              }}
              onDelete={() => {
                setConfirmDelete(true);
              }}
            />
          )}

          {canViewMedia ? (
            <SectionCard
              title="Dokumen Armada"
              subtitle="STNK, KIR, dan izin trayek (tautan signed 30 menit)"
              icon={FileText}
              action={
                <span className="rounded-full bg-muted px-2 py-0.5 text-[11px] font-bold text-foreground tabular-nums">
                  {documents.length}
                </span>
              }
            >
              <DocumentTable
                documents={documents}
                invalidateKeys={[
                  queryKeys.vehicles.detail(vehicle.id),
                  queryKeys.media.all,
                ]}
                revalidatePaths={[`/vehicles/${vehicle.id}`]}
              />

              {canUpdate ? (
                <div className="border-t border-border/70 pt-3">
                  <AttachmentUploader
                    endpoint={`/api/uploads/vehicles/${vehicle.id}/attachments`}
                    category="document"
                    compact
                    submitLabel="Unggah Dokumen"
                    onSuccess={() => {
                      router.refresh();
                    }}
                  />
                </div>
              ) : null}
            </SectionCard>
          ) : null}
        </div>

        <div className="space-y-4 lg:col-span-5">
          <VehicleThumbnailCard
            vehicleId={vehicle.id}
            vehicleName={vehicle.name}
            thumbUrl={thumbUrl}
            canUpdate={canUpdate}
            onUploaded={() => {
              router.refresh();
            }}
          />

          <VehiclePhotosCard
            vehicleId={vehicle.id}
            vehicleName={vehicle.name}
            photos={photos}
            canUpdate={canUpdate}
            onChanged={() => {
              router.refresh();
            }}
          />
        </div>
      </div>

      <ConfirmDialog
        open={confirmDelete}
        onOpenChange={setConfirmDelete}
        title="Hapus Kendaraan?"
        description={`Kendaraan "${vehicle.name}" akan dihapus permanen.`}
        isLoading={deleteMutation.isPending}
        onConfirm={() => {
          deleteMutation.mutate(undefined);
        }}
      />
    </div>
  );
}
