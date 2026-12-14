"use client";

import { FormInput } from "@/components/forms/form-input";
import type { CompanySettingFormValues } from "@/features/company-settings/schemas/company-setting.schemas";

/** Bank payment fields placed inside the payment SettingsSection card. */
export function CompanyBankFields(): React.JSX.Element {
  return (
    <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
      <FormInput<CompanySettingFormValues>
        name="bank_name"
        label="Nama Bank"
        placeholder="BCA / BRI / Mandiri"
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
  );
}
