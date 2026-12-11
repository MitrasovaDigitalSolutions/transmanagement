"use client";

import { Loader2, Save } from "lucide-react";
import { FormProvider, type UseFormReturn } from "react-hook-form";
import { FormInput } from "@/components/forms/form-input";
import { FormTextarea } from "@/components/forms/form-textarea";
import { Button } from "@/components/ui/button";
import { CompanyBankFields } from "@/features/company-settings/components/company-bank-fields";
import type { CompanySettingFormValues } from "@/features/company-settings/schemas/company-setting.schemas";

interface CompanyProfileEditorProps {
  methods: UseFormReturn<CompanySettingFormValues>;
  isSaving: boolean;
  onSubmit: (event: React.SyntheticEvent<HTMLFormElement>) => void;
}

export function CompanyProfileEditor({
  methods,
  isSaving,
  onSubmit,
}: CompanyProfileEditorProps): React.JSX.Element {
  return (
    <FormProvider {...methods}>
      <form onSubmit={onSubmit} className="space-y-3">
        <div className="grid grid-cols-1 gap-x-3 gap-y-2.5 sm:grid-cols-2">
          <FormInput<CompanySettingFormValues>
            name="name"
            label="Nama perusahaan"
            placeholder="Contoh: PT Mitra Sejati Persada"
            maxLength={150}
            required
          />
          <FormInput<CompanySettingFormValues>
            name="tagline"
            label="Tagline (opsional)"
            placeholder="Solusi Nyaman Perjalanan Anda"
            maxLength={100}
          />
          <FormInput<CompanySettingFormValues>
            name="phone"
            label="WhatsApp / telepon (opsional)"
            placeholder="081234567890"
            maxLength={30}
            helperText="Dipakai pada tombol WhatsApp jadwal publik."
          />
          <FormInput<CompanySettingFormValues>
            name="admin_name"
            label="Nama admin (opsional)"
            placeholder="Nama yang tercetak di kwitansi / SPJ"
            maxLength={100}
          />
          <FormTextarea<CompanySettingFormValues>
            name="office_address"
            label="Alamat kantor (opsional)"
            placeholder="Jl. Sudirman No. 12, Surakarta"
            rows={2}
            containerClassName="sm:col-span-2"
          />
        </div>
        <CompanyBankFields />
        <div className="flex justify-end border-t border-border pt-2.5">
          <Button
            type="submit"
            disabled={isSaving}
            className="h-11 w-full gap-2 rounded-lg px-4 text-xs font-semibold sm:h-10 sm:w-auto"
          >
            {isSaving ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                <span>Menyimpan...</span>
              </>
            ) : (
              <>
                <Save className="size-4" />
                <span>Simpan perubahan</span>
              </>
            )}
          </Button>
        </div>
      </form>
    </FormProvider>
  );
}
