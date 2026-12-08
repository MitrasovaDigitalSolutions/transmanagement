"use client";

import { FormInput } from "@/components/forms/form-input";
import type { CompanySettingFormValues } from "@/features/company-settings/schemas/company-setting.schemas";

export function CompanyBankFields(): React.JSX.Element {
  return (
    <div className="space-y-3 rounded-xl border border-border bg-muted/25 p-3.5">
      <p className="text-xs font-bold text-foreground">
        Informasi Rekening Pembayaran (Opsional)
      </p>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <FormInput<CompanySettingFormValues>
          name="bank_name"
          label="Nama Bank"
          placeholder="Contoh: BCA / BRI"
          maxLength={100}
        />
        <FormInput<CompanySettingFormValues>
          name="bank_account_number"
          label="Nomor Rekening"
          placeholder="Contoh: 1234567890"
          maxLength={50}
        />
        <FormInput<CompanySettingFormValues>
          name="bank_account_name"
          label="Atas Nama"
          placeholder="Contoh: PT Mitra Sejati"
          maxLength={150}
        />
      </div>
    </div>
  );
}
