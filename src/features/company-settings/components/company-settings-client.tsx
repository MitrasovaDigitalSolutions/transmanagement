"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Building2, Loader2, Save } from "lucide-react";
import { useState } from "react";
import { FormProvider, useForm, useWatch } from "react-hook-form";
import { FormInput } from "@/components/forms/form-input";
import { FormTextarea } from "@/components/forms/form-textarea";
import { CompanyBrandMark } from "@/components/shared/company-brand-mark";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { updateCompanyNameAction } from "@/features/company-settings/actions/company-settings.actions";
import { CompanyBankFields } from "@/features/company-settings/components/company-bank-fields";
import { CompanyLogoCard } from "@/features/company-settings/components/company-logo-card";
import {
  companySettingSchema,
  type CompanySettingFormValues,
} from "@/features/company-settings/schemas/company-setting.schemas";
import { resolveCompanyDisplayName } from "@/features/company-settings/utils/company-brand";
import { useCrudMutation } from "@/hooks/use-crud-mutation";
import { useServerErrors } from "@/hooks/use-server-errors";
import { queryKeys } from "@/lib/query-keys";
import type { CompanySetting } from "@/types/domain.types";

interface CompanySettingsClientProps {
  initialSetting: CompanySetting;
}

export function CompanySettingsClient({
  initialSetting,
}: CompanySettingsClientProps): React.JSX.Element {
  const [company, setCompany] = useState<CompanySetting>(initialSetting);

  const methods = useForm<CompanySettingFormValues>({
    resolver: zodResolver(companySettingSchema),
    defaultValues: {
      name: initialSetting.name ?? "",
      tagline: initialSetting.tagline ?? "",
      phone: initialSetting.phone ?? "",
      bank_name: initialSetting.bank_name ?? "",
      bank_account_number: initialSetting.bank_account_number ?? "",
      bank_account_name: initialSetting.bank_account_name ?? "",
      office_address: initialSetting.office_address ?? "",
    },
  });

  const watchedName = useWatch({ control: methods.control, name: "name" });
  const previewName = resolveCompanyDisplayName(watchedName);
  const applyServerErrors = useServerErrors(methods.setError);

  const nameMutation = useCrudMutation<CompanySettingFormValues, CompanySetting>({
    mutationFn: (values) => updateCompanyNameAction(values),
    invalidateKeys: [queryKeys.companySetting.all],
    onSuccess: (data) => {
      setCompany(data);
      methods.reset({
        name: data.name ?? "",
        tagline: data.tagline ?? "",
        phone: data.phone ?? "",
        bank_name: data.bank_name ?? "",
        bank_account_number: data.bank_account_number ?? "",
        bank_account_name: data.bank_account_name ?? "",
        office_address: data.office_address ?? "",
      });
    },
    onError: (result) => {
      applyServerErrors(result.fieldErrors);
    },
  });

  const handleSubmit = methods.handleSubmit((values) => {
    nameMutation.mutate(values);
  });

  return (
    <div className="space-y-4">
      <Card className="rounded-2xl border border-border bg-card p-5 shadow-2xs">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Building2 className="size-4 text-primary" />
              <h2 className="text-sm font-extrabold text-foreground">
                Identitas Perusahaan
              </h2>
            </div>
            <p className="text-xs text-muted-foreground">
              Nama ini tampil pada sidebar admin, halaman login, dan header
              halaman jadwal publik.
            </p>
          </div>

          <div className="flex items-center gap-2.5 rounded-xl border border-border bg-muted/40 px-3 py-2">
            <CompanyBrandMark
              name={previewName}
              logoUrl={company.logo_url}
              size="sm"
            />
            <div className="min-w-0">
              <p className="max-w-[180px] truncate text-xs font-bold text-foreground">
                {previewName}
              </p>
              <p className="text-[10px] text-muted-foreground">
                Pratinjau Branding
              </p>
            </div>
          </div>
        </div>

        <FormProvider {...methods}>
          <form onSubmit={(e) => { void handleSubmit(e); }} className="space-y-4">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <FormInput<CompanySettingFormValues>
                name="name"
                label="Nama Perusahaan"
                placeholder="Contoh: PT Mitra Sejati Persada"
                maxLength={150}
                required
              />
              <FormInput<CompanySettingFormValues>
                name="tagline"
                label="Tagline (Opsional)"
                placeholder="Contoh: Solusi Nyaman Perjalanan Anda"
                maxLength={100}
              />
            </div>
            <FormInput<CompanySettingFormValues>
              name="phone"
              label="Nomor WhatsApp / Telepon (Opsional)"
              placeholder="Contoh: 081234567890 atau 6281234567890"
              maxLength={30}
              helperText="Dipakai otomatis untuk tombol pesan WhatsApp pada halaman jadwal publik."
            />
            <FormTextarea<CompanySettingFormValues>
              name="office_address"
              label="Alamat Kantor (Opsional)"
              placeholder="Contoh: Jl. Sudirman No. 12, Surakarta"
              rows={2}
            />
            <CompanyBankFields />
            <div className="flex justify-end border-t border-border pt-3">
              <Button
                type="submit"
                disabled={nameMutation.isPending}
                className="h-10 w-full gap-1.5 rounded-xl px-5 text-xs font-semibold sm:h-9 sm:w-auto"
              >
                {nameMutation.isPending ? (
                  <>
                    <Loader2 className="size-3.5 animate-spin" />
                    <span>Menyimpan...</span>
                  </>
                ) : (
                  <>
                    <Save className="size-3.5" />
                    <span>Simpan Profil</span>
                  </>
                )}
              </Button>
            </div>
          </form>
        </FormProvider>
      </Card>

      <CompanyLogoCard company={company} onUpdated={setCompany} />
    </div>
  );
}
