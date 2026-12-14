"use client";

import { Building2, Landmark, Loader2, RotateCcw, Save } from "lucide-react";
import { FormInput } from "@/components/forms/form-input";
import { FormTextarea } from "@/components/forms/form-textarea";
import { Button } from "@/components/ui/button";
import { SettingsSection } from "@/components/ui/settings-section";
import { CompanyBankFields } from "@/features/company-settings/components/company-bank-fields";
import type { CompanySettingFormValues } from "@/features/company-settings/schemas/company-setting.schemas";

interface CompanyProfileFieldsProps {
  isDirty: boolean;
  isSaving: boolean;
  onReset: () => void;
}

/** Immediately editable company profile & payment settings grouped in clean SettingsSection cards. */
export function CompanyProfileFields({
  isDirty,
  isSaving,
  onReset,
}: CompanyProfileFieldsProps): React.JSX.Element {
  const bankFooter = (
    <div className="flex flex-col-reverse gap-2 sm:flex-row sm:items-center sm:justify-between">
      <p className="text-xs text-muted-foreground">
        {isDirty
          ? "Ada perubahan yang belum disimpan."
          : "Semua perubahan profil sudah tersimpan."}
      </p>
      <div className="flex items-center justify-end gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={!isDirty || isSaving}
          onClick={onReset}
          className="h-9 flex-1 gap-1.5 rounded-xl px-3 text-xs sm:flex-none"
        >
          <RotateCcw className="size-3.5" />
          <span>Reset</span>
        </Button>
        <Button
          type="submit"
          size="sm"
          disabled={!isDirty || isSaving}
          className="h-9 flex-1 gap-1.5 rounded-xl px-4 text-xs font-semibold sm:flex-none"
        >
          {isSaving ? (
            <>
              <Loader2 className="size-3.5 animate-spin" />
              <span>Menyimpan...</span>
            </>
          ) : (
            <>
              <Save className="size-3.5" />
              <span>Simpan Perubahan</span>
            </>
          )}
        </Button>
      </div>
    </div>
  );

  return (
    <div className="space-y-4">
      <SettingsSection
        title="Identitas & Kontak"
        description="Tampil di sidebar aplikasi, halaman jadwal publik, dan header dokumen."
        icon={Building2}
      >
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
          <FormInput<CompanySettingFormValues>
            name="name"
            label="Nama Perusahaan"
            placeholder="Contoh: PT Mitra Sejati Persada"
            maxLength={150}
            required
          />
          <FormInput<CompanySettingFormValues>
            name="tagline"
            label="Tagline"
            placeholder="Solusi Nyaman Perjalanan Anda"
            maxLength={100}
          />
          <FormInput<CompanySettingFormValues>
            name="phone"
            label="Nomor WhatsApp / Telepon"
            placeholder="081234567890"
            maxLength={30}
            helperText="Otomatis dipakai pada tombol WhatsApp Jadwal Publik."
          />
          <FormInput<CompanySettingFormValues>
            name="admin_name"
            label="Nama Penandatangan (Admin)"
            placeholder="Nama yang tercetak di Kwitansi / SPJ"
            maxLength={100}
            helperText="Dicetak di bawah tanda tangan pada Kwitansi & SPJ."
          />
          <FormTextarea<CompanySettingFormValues>
            name="office_address"
            label="Alamat Kantor"
            placeholder="Jl. Sudirman No. 12, Surakarta"
            rows={2}
            containerClassName="sm:col-span-2"
          />
        </div>
      </SettingsSection>

      <SettingsSection
        title="Rekening Pembayaran"
        description="Dicantumkan otomatis pada Kwitansi untuk panduan transfer pelanggan."
        icon={Landmark}
        footer={bankFooter}
      >
        <CompanyBankFields />
      </SettingsSection>
    </div>
  );
}
