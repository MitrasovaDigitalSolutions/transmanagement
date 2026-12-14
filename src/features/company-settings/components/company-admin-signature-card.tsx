"use client";

import { PenLine, Trash2 } from "lucide-react";
import { useState } from "react";
import { ConfirmDialog } from "@/components/feedback/confirm-dialog";
import { Button } from "@/components/ui/button";
import { SectionCard } from "@/components/ui/section-card";
import { deleteCompanyAdminSignatureAction } from "@/features/company-settings/actions/company-settings.actions";
import { CompanySignatureCurrentPreview } from "@/features/company-settings/components/company-signature-current-preview";
import { CompanySignatureEditDialog } from "@/features/company-settings/components/company-signature-edit-dialog";
import { useCrudMutation } from "@/hooks/use-crud-mutation";
import { queryKeys } from "@/lib/query-keys";
import type { CompanySetting } from "@/types/domain.types";

interface CompanyAdminSignatureCardProps {
  company: CompanySetting;
  adminName?: string | null;
  onUpdated: (next: CompanySetting) => void;
}

/** Admin digital signature card for printed receipts (Kwitansi) and dispatch orders (SPJ). */
export function CompanyAdminSignatureCard({
  company,
  adminName,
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
    <SectionCard
      title="Tanda Tangan Admin"
      subtitle="Tercetak otomatis pada Kwitansi dan SPJ."
      icon={PenLine}
    >
      <CompanySignatureCurrentPreview
        src={company.admin_signature_url}
        adminName={adminName ?? company.admin_name}
      />

      <div className="flex items-center gap-2 border-t border-border/70 pt-2.5">
        <Button
          type="button"
          variant={company.admin_signature_url ? "outline" : "default"}
          size="sm"
          disabled={deleteMutation.isPending}
          onClick={() => {
            setIsEditing(true);
          }}
          className="h-9 flex-1 gap-1.5 rounded-xl text-xs font-semibold"
        >
          <PenLine className="size-3.5" />
          <span>
            {company.admin_signature_url
              ? "Ubah Tanda Tangan"
              : "Buat Tanda Tangan"}
          </span>
        </Button>

        {company.admin_signature_url ? (
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={deleteMutation.isPending}
            onClick={() => {
              setConfirmDelete(true);
            }}
            className="h-9 shrink-0 gap-1.5 rounded-xl border-rose-200 px-3 text-xs font-semibold text-rose-600 hover:bg-rose-50 dark:border-rose-500/30 dark:text-rose-400 dark:hover:bg-rose-500/10"
          >
            <Trash2 className="size-3.5" />
            <span>Hapus</span>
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
        title="Hapus Tanda Tangan Admin?"
        description="Tanda tangan tidak akan muncul pada dokumen yang dicetak berikutnya."
        confirmLabel="Hapus Tanda Tangan"
        isLoading={deleteMutation.isPending}
        onConfirm={() => {
          deleteMutation.mutate(undefined);
        }}
      />
    </SectionCard>
  );
}
