"use client";

import { FileText, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { ExpiryBadge } from "@/components/domain/expiry-badge";
import { FileLink } from "@/components/domain/file-link";
import { ConfirmDialog } from "@/components/feedback/confirm-dialog";
import { Button } from "@/components/ui/button";
import { useCrudMutation } from "@/hooks/use-crud-mutation";
import { useDeleteConfirm } from "@/hooks/use-delete-confirm";
import { deleteAttachmentAction } from "@/lib/actions/attachment.actions";
import { useAuth } from "@/providers/auth-provider";
import type { Attachment } from "@/types/domain.types";
import { formatFileSize } from "@/utils/format";

interface DocumentTableProps {
  documents: Attachment[];
  invalidateKeys?: readonly (readonly unknown[])[];
  revalidatePaths?: readonly string[];
  emptyMessage?: string;
}

export function DocumentTable({
  documents,
  invalidateKeys,
  revalidatePaths = [],
  emptyMessage = "Belum ada dokumen yang diunggah.",
}: DocumentTableProps): React.JSX.Element {
  const router = useRouter();
  const { can } = useAuth();
  const canDelete = can("media.delete");
  const deleteConfirm = useDeleteConfirm<Attachment>();

  const deleteMutation = useCrudMutation({
    mutationFn: (id: number) => deleteAttachmentAction(id, revalidatePaths),
    invalidateKeys,
    onSuccess: () => {
      deleteConfirm.close();
    },
    onError: () => {
      deleteConfirm.close();
    },
  });

  if (documents.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-border bg-muted/30 px-4 py-6 text-center text-xs text-muted-foreground">
        {emptyMessage}
      </div>
    );
  }

  return (
    <div className="space-y-2.5">
      {documents.map((doc) => (
        <div
          key={doc.id}
          className="flex flex-col justify-between gap-3 rounded-xl border border-border bg-card p-3 sm:flex-row sm:items-center"
        >
          <div className="flex min-w-0 items-start gap-2.5">
            <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <FileText className="size-4" />
            </div>
            <div className="min-w-0 space-y-1">
              <p className="truncate text-xs font-bold text-foreground">
                {doc.label ?? doc.original_name}
              </p>
              <p className="truncate text-[11px] text-muted-foreground">
                {doc.original_name} · {formatFileSize(doc.size)}
              </p>
              <ExpiryBadge expiresAt={doc.expires_at} />
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1.5 self-end sm:self-center">
            <FileLink
              signedUrl={doc.url}
              label="Lihat"
              onExpired={() => {
                router.refresh();
              }}
              className="h-8 rounded-lg px-2.5 text-xs"
            />
            {canDelete ? (
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                aria-label={`Hapus ${doc.label ?? doc.original_name}`}
                onClick={() => {
                  deleteConfirm.requestDelete(doc);
                }}
                className="size-8 rounded-lg text-rose-600 hover:bg-rose-50 hover:text-rose-700 dark:text-rose-400 dark:hover:bg-rose-950/60"
              >
                <Trash2 className="size-4" />
              </Button>
            ) : null}
          </div>
        </div>
      ))}

      <ConfirmDialog
        open={deleteConfirm.isOpen}
        onOpenChange={deleteConfirm.setOpen}
        title="Hapus Dokumen?"
        description={`Dokumen "${deleteConfirm.target?.label ?? deleteConfirm.target?.original_name ?? ""}" akan dihapus permanen.`}
        isLoading={deleteMutation.isPending}
        onConfirm={() => {
          if (deleteConfirm.target) {
            deleteMutation.mutate(deleteConfirm.target.id);
          }
        }}
      />
    </div>
  );
}
