"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, RotateCcw, Save } from "lucide-react";
import { useState } from "react";
import { FormProvider, useForm, useWatch } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { updateCompanyNameAction } from "@/features/company-settings/actions/company-settings.actions";
import { CompanyAdminSignatureCard } from "@/features/company-settings/components/company-admin-signature-card";
import { CompanyLogoCard } from "@/features/company-settings/components/company-logo-card";
import { CompanyProfileFields } from "@/features/company-settings/components/company-profile-fields";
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

function renderFloatingSaveBar(params: {
  isSaving: boolean;
  onReset: () => void;
  onSave: () => void;
}): React.JSX.Element {
  return (
    <div className="fixed inset-x-3 bottom-20 z-40 mx-auto flex max-w-xl items-center justify-between gap-2 rounded-2xl border border-primary/30 bg-card/95 px-3.5 py-2.5 shadow-lg backdrop-blur-sm md:bottom-5">
      <div className="flex min-w-0 items-center gap-2">
        <span className="size-2 shrink-0 animate-pulse rounded-full bg-amber-500" />
        <span className="truncate text-xs font-semibold text-foreground">
          Perubahan belum disimpan
        </span>
      </div>
      <div className="flex shrink-0 items-center gap-1.5">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          disabled={params.isSaving}
          onClick={params.onReset}
          className="h-8 gap-1 rounded-xl px-2.5 text-xs"
        >
          <RotateCcw className="size-3" />
          <span>Batal</span>
        </Button>
        <Button
          type="button"
          size="sm"
          disabled={params.isSaving}
          onClick={params.onSave}
          className="h-8 gap-1.5 rounded-xl px-3.5 text-xs font-semibold"
        >
          {params.isSaving ? (
            <Loader2 className="size-3.5 animate-spin" />
          ) : (
            <Save className="size-3.5" />
          )}
          <span>{params.isSaving ? "Menyimpan..." : "Simpan"}</span>
        </Button>
      </div>
    </div>
  );
}

/** Always-editable company profile & asset settings with floating unsaved-changes save bar. */
export function CompanySettingsClient({
  initialSetting,
}: CompanySettingsClientProps): React.JSX.Element {
  const [company, setCompany] = useState<CompanySetting>(initialSetting);
  const methods = useForm<CompanySettingFormValues>({
    resolver: zodResolver(companySettingSchema),
    defaultValues: toFormValues(initialSetting),
  });
  const applyServerErrors = useServerErrors(methods.setError);
  const watchedAdminName = useWatch({
    control: methods.control,
    name: "admin_name",
  });

  const saveMutation = useCrudMutation<CompanySettingFormValues, CompanySetting>({
    mutationFn: updateCompanyNameAction,
    invalidateKeys: [queryKeys.companySetting.all],
    onSuccess: (nextCompany) => {
      setCompany(nextCompany);
      methods.reset(toFormValues(nextCompany));
    },
    onError: (result) => {
      applyServerErrors(result.fieldErrors);
    },
  });

  const handleReset = (): void => {
    methods.reset(toFormValues(company));
    methods.clearErrors();
  };

  const handleSubmit = methods.handleSubmit((values) => {
    saveMutation.mutate(values);
  });

  const isDirty = methods.formState.isDirty;

  return (
    <div className="space-y-4 pb-16 md:pb-10">
      <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1.45fr)_minmax(320px,0.85fr)]">
        <FormProvider {...methods}>
          <form
            onSubmit={(event) => {
              void handleSubmit(event);
            }}
          >
            <CompanyProfileFields
              isDirty={isDirty}
              isSaving={saveMutation.isPending}
              onReset={handleReset}
            />
          </form>
        </FormProvider>

        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-1">
          <CompanyLogoCard company={company} onUpdated={setCompany} />
          <CompanyAdminSignatureCard
            company={company}
            adminName={watchedAdminName}
            onUpdated={setCompany}
          />
        </div>
      </div>

      {isDirty
        ? renderFloatingSaveBar({
            isSaving: saveMutation.isPending,
            onReset: handleReset,
            onSave: () => {
              void handleSubmit();
            },
          })
        : null}
    </div>
  );
}
