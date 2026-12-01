"use client";

import { AlertTriangle } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { AttachmentUploader } from "@/components/domain/attachment-uploader";
import { DocumentTable } from "@/components/domain/document-table";
import { ConfirmDialog } from "@/components/feedback/confirm-dialog";
import { Card } from "@/components/ui/card";
import { deleteCrewAction } from "@/features/crews/actions/crews.actions";
import { CrewForm } from "@/features/crews/components/crew-form";
import { CrewInfoCard } from "@/features/crews/components/crew-info-card";
import { useCrudMutation } from "@/hooks/use-crud-mutation";
import { queryKeys } from "@/lib/query-keys";
import { useAuth } from "@/providers/auth-provider";
import type { Crew } from "@/types/domain.types";
import { getExpiryState } from "@/utils/date";

interface CrewDetailClientProps {
  crew: Crew;
}

export function CrewDetailClient({
  crew,
}: CrewDetailClientProps): React.JSX.Element {
  const router = useRouter();
  const { can } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const canUpdate = can("crews.update");
  const canDelete = can("crews.delete");
  const canViewMedia = can("media.view");

  const simState =
    crew.type === "driver" ? getExpiryState(crew.sim_expires_at) : null;
  const documents = crew.documents ?? [];
  const defaultDocLabel =
    crew.type === "driver" && crew.sim_type
      ? `SIM ${crew.sim_type}`
      : "Dokumen Crew";

  const deleteMutation = useCrudMutation({
    mutationFn: () => deleteCrewAction(crew.id),
    invalidateKeys: [queryKeys.crews.all],
    onSuccess: () => {
      router.push("/crews");
    },
    onError: () => {
      setConfirmDelete(false);
    },
  });

  return (
    <div className="space-y-6">
      {simState === "expired" || simState === "soon" ? (
        <div className="flex items-center gap-2.5 rounded-2xl border border-amber-500/30 bg-amber-50/70 px-4 py-3 text-xs font-medium text-amber-800 dark:bg-amber-950/50 dark:text-amber-200">
          <AlertTriangle className="size-4 shrink-0 text-amber-600 dark:text-amber-400" />
          <span>
            {simState === "expired"
              ? "SIM pengemudi ini sudah kedaluwarsa. Segera lakukan perpanjangan."
              : "Masa berlaku SIM pengemudi ini akan habis dalam kurang dari 30 hari."}
          </span>
        </div>
      ) : null}

      {isEditing && canUpdate ? (
        <CrewForm
          crew={crew}
          onSaved={() => {
            setIsEditing(false);
            router.refresh();
          }}
          onCancel={() => {
            setIsEditing(false);
          }}
        />
      ) : (
        <CrewInfoCard
          crew={crew}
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
        <Card className="space-y-4 rounded-2xl border border-border bg-card p-5 shadow-2xs sm:p-6">
          <div>
            <h3 className="text-sm font-bold text-foreground">
              Dokumen SIM & Identitas Crew
            </h3>
            <p className="text-[11px] text-muted-foreground">
              Crew hanya mendukung lampiran kategori dokumen (foto atau PDF).
            </p>
          </div>

          <DocumentTable
            documents={documents}
            invalidateKeys={[queryKeys.crews.detail(crew.id), queryKeys.media.all]}
            revalidatePaths={[`/crews/${crew.id}`]}
          />

          {canUpdate ? (
            <div className="border-t border-border pt-4">
              <h4 className="mb-3 text-xs font-bold text-foreground">
                Unggah Dokumen Baru
              </h4>
              <AttachmentUploader
                endpoint={`/api/uploads/crews/${crew.id}/attachments`}
                category="document"
                defaultLabel={defaultDocLabel}
                submitLabel="Unggah Dokumen"
                onSuccess={() => {
                  router.refresh();
                }}
              />
            </div>
          ) : null}
        </Card>
      ) : null}

      <ConfirmDialog
        open={confirmDelete}
        onOpenChange={setConfirmDelete}
        title="Hapus Crew?"
        description={`Data crew "${crew.name}" akan dihapus permanen.`}
        isLoading={deleteMutation.isPending}
        onConfirm={() => {
          deleteMutation.mutate(undefined);
        }}
      />
    </div>
  );
}
