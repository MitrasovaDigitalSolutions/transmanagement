"use client";

import { FormInput } from "@/components/forms/form-input";
import type { CompanySettingFormValues } from "@/features/company-settings/schemas/company-setting.schemas";

export function CompanyBankFields(): React.JSX.Element {
  return (
    <fieldset className="space-y-2 border-t border-border pt-3">
      <legend className="mb-2 text-[11px] font-bold text-foreground">
        Rekening Pembayaran{" "}
        <span className="font-normal text-muted-foreground">(opsional)</span>
      </legend>
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
        <FormInput<CompanySettingFormValues>
          name="bank_name"
          label="Nama Bank"
          placeholder="BCA / BRI"
          maxLength={100}
        />
        <FormInput<CompanySettingFormValues>
          name="bank_account_number"
          label="Nomor Rekening"
          placeholder="1234567890"
          maxLength={50}
        />
        <FormInput<CompanySettingFormValues>
          name="bank_account_name"
          label="Atas Nama"
          placeholder="Nama pemilik rekening"
          maxLength={150}
        />
      </div>
    </fieldset>
  );
}
