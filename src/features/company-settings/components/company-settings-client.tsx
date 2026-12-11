"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Building2, Pencil, X } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { updateCompanyNameAction } from "@/features/company-settings/actions/company-settings.actions";
import { CompanyAdminSignatureCard } from "@/features/company-settings/components/company-admin-signature-card";
import { CompanyLogoCard } from "@/features/company-settings/components/company-logo-card";
import { CompanyProfileEditor } from "@/features/company-settings/components/company-profile-editor";
import { CompanyProfileSummary } from "@/features/company-settings/components/company-profile-summary";
import {
  companySettingSchema,
  type CompanySettingFormValues,
} from "@/features/company-settings/schemas/company-setting.schemas";
import { useCrudMutation } from "@/hooks/use-crud-mutation";
import { useServerErrors } from "@/hooks/use-server-errors";
import { queryKeys } from "@/lib/query-keys";
import type { CompanySetting } from "@/types/domain.types";

interface CompanySettingsClientProps {
  initialSetting: CompanySetting;
}

function toFormValues(company: CompanySetting): CompanySettingFormValues {
  return {
    name: company.name ?? "",
    tagline: company.tagline ?? "",
    phone: company.phone ?? "",
    admin_name: company.admin_name ?? "",
    bank_name: company.bank_name ?? "",
    bank_account_number: company.bank_account_number ?? "",
    bank_account_name: company.bank_account_name ?? "",
    office_address: company.office_address ?? "",
  };
}

export function CompanySettingsClient({
  initialSetting,
}: CompanySettingsClientProps): React.JSX.Element {
  const [company, setCompany] = useState<CompanySetting>(initialSetting);
  const [isEditing, setIsEditing] = useState(false);
  const methods = useForm<CompanySettingFormValues>({
    resolver: zodResolver(companySettingSchema),
    defaultValues: toFormValues(initialSetting),
  });
  const applyServerErrors = useServerErrors(methods.setError);

  const saveMutation = useCrudMutation<CompanySettingFormValues, CompanySetting>({
    mutationFn: updateCompanyNameAction,
    invalidateKeys: [queryKeys.companySetting.all],
    onSuccess: (nextCompany) => {
      setCompany(nextCompany);
      methods.reset(toFormValues(nextCompany));
      setIsEditing(false);
    },
    onError: (result) => {
      applyServerErrors(result.fieldErrors);
    },
  });

  const handleCancel = (): void => {
    methods.reset(toFormValues(company));
    methods.clearErrors();
    setIsEditing(false);
  };
  const handleSubmit = methods.handleSubmit((values) => {
    saveMutation.mutate(values);
  });

  return (
    <div className="grid items-start gap-3 lg:grid-cols-[minmax(0,1.35fr)_minmax(300px,0.65fr)]">
      <Card className="rounded-xl border border-border bg-card p-3 shadow-2xs sm:p-4">
        <div className="mb-3 flex items-center justify-between gap-2 border-b border-border pb-3">
          <div className="flex min-w-0 items-center gap-2">
            <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <Building2 className="size-4" />
            </span>
            <div className="min-w-0">
              <h2 className="truncate text-sm font-extrabold text-foreground">
                {isEditing ? "Ubah profil perusahaan" : "Profil perusahaan"}
              </h2>
              <p className="hidden text-[11px] text-muted-foreground sm:block">
                Identitas dan rekening untuk aplikasi serta dokumen.
              </p>
            </div>
          </div>
          {isEditing ? (
            <Button
              type="button"
              variant="outline"
              onClick={handleCancel}
              disabled={saveMutation.isPending}
              className="h-10 shrink-0 gap-1.5 rounded-lg px-3 text-xs"
            >
              <X className="size-3.5" />
              Batal
            </Button>
          ) : (
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setIsEditing(true);
              }}
              className="h-10 shrink-0 gap-1.5 rounded-lg px-3 text-xs"
            >
              <Pencil className="size-3.5" />
              Ubah
            </Button>
          )}
        </div>

        {isEditing ? (
          <CompanyProfileEditor
            methods={methods}
            isSaving={saveMutation.isPending}
            onSubmit={(event) => {
              void handleSubmit(event);
            }}
          />
        ) : (
          <CompanyProfileSummary company={company} />
        )}
      </Card>

      <div className="grid gap-3">
        <CompanyLogoCard company={company} onUpdated={setCompany} />
        <CompanyAdminSignatureCard company={company} onUpdated={setCompany} />
      </div>
    </div>
  );
}
