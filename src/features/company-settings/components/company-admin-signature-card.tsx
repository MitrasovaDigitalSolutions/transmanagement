"use client";

import { PenLine, Trash2 } from "lucide-react";
import { useState } from "react";
import { ConfirmDialog } from "@/components/feedback/confirm-dialog";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { CompanySignatureCurrentPreview } from "@/features/company-settings/components/company-signature-current-preview";
import { CompanySignatureEditDialog } from "@/features/company-settings/components/company-signature-edit-dialog";
import { deleteCompanyAdminSignatureAction } from "@/features/company-settings/actions/company-settings.actions";
import { useCrudMutation } from "@/hooks/use-crud-mutation";
import { queryKeys } from "@/lib/query-keys";
import type { CompanySetting } from "@/types/domain.types";

interface CompanyAdminSignatureCardProps {
  company: CompanySetting;
  onUpdated: (next: CompanySetting) => void;
}

export function CompanyAdminSignatureCard({
  company,
  onUpdated,
}: CompanyAdminSignatureCardProps): React.JSX.Element {
  const [isEditing, setIsEditing] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const deleteMutation = useCrudMutation<undefined, CompanySetting>({
    mutationFn: () => deleteCompanyAdminSignatureAction(),
    invalidateKeys: [queryKeys.companySetting.all],
    onSuccess: (nextCompany) => {
      onUpdated(nextCompany);
      setConfirmDelete(false);
    },
    onError: () => {
      setConfirmDelete(false);
    },
  });

  return (
    <Card className="space-y-3 rounded-xl border border-border bg-card p-3 shadow-2xs sm:p-3.5">
      <div className="flex items-start gap-2">
        <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
          <PenLine className="size-4" />
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="text-sm font-extrabold text-foreground">
            Tanda Tangan Admin
          </h2>
          <p className="mt-0.5 text-[11px] leading-relaxed text-muted-foreground">
            Digunakan pada kwitansi dan SPJ.
          </p>
        </div>
      </div>

      <div className="min-h-20 rounded-lg border border-border bg-muted/20 p-2.5">
        {company.admin_signature_url ? (
          <CompanySignatureCurrentPreview src={company.admin_signature_url} />
        ) : (
          <div className="flex min-h-14 flex-col justify-center">
            <p className="text-xs font-semibold text-foreground">
              Belum ada tanda tangan
            </p>
            <p className="mt-0.5 text-[11px] text-muted-foreground">
              Buat tanda tangan untuk dokumen cetak.
            </p>
          </div>
        )}
      </div>

      <div className="space-y-2 border-t border-border pt-3">
        <Button
          type="button"
          disabled={deleteMutation.isPending}
          onClick={() => {
            setIsEditing(true);
          }}
          className="h-11 w-full gap-2 rounded-lg text-xs font-semibold"
        >
          <PenLine className="size-4" />
          {company.admin_signature_url
            ? "Ubah tanda tangan"
            : "Buat tanda tangan"}
        </Button>
        {company.admin_signature_url ? (
          <Button
            type="button"
            variant="destructive"
            disabled={deleteMutation.isPending}
            onClick={() => {
              setConfirmDelete(true);
            }}
            className="h-10 w-full gap-2 rounded-lg text-xs"
          >
            <Trash2 className="size-3.5" />
            Hapus tanda tangan
          </Button>
        ) : null}
      </div>

      <CompanySignatureEditDialog
        open={isEditing}
        company={company}
        onOpenChange={setIsEditing}
        onUpdated={onUpdated}
      />
      <ConfirmDialog
        open={confirmDelete}
        onOpenChange={setConfirmDelete}
        title="Hapus tanda tangan admin?"
        description="Tanda tangan tidak akan muncul pada dokumen yang dicetak berikutnya."
        confirmLabel="Hapus tanda tangan"
        isLoading={deleteMutation.isPending}
        onConfirm={() => {
          deleteMutation.mutate(undefined);
        }}
      />
    </Card>
  );
}
