"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { companySettingRepository } from "@/features/company-settings/repositories/company-setting.repository";
import {
  companySettingSchema,
  type CompanySettingFormValues,
} from "@/features/company-settings/schemas/company-setting.schemas";
import { COMPANY_SETTING_CACHE_TAG } from "@/features/company-settings/utils/company-brand";
import { revalidateAppPaths, withAuthAction } from "@/lib/actions/action-runner";
import type { CompanySetting } from "@/types/domain.types";
import type { ActionResult } from "@/types/http.types";
import { validateAttachmentFile } from "@/utils/file-validation";

function revalidateCompanyBrandingCache(): void {
  revalidateTag(COMPANY_SETTING_CACHE_TAG, { expire: 0 });
  revalidatePath("/", "layout");
  revalidateAppPaths([
    "/settings/company",
    "/",
    "/jadwal",
    "/embed/jadwal",
    "/login",
  ]);
}

export async function updateCompanyNameAction(
  rawValues: CompanySettingFormValues
): Promise<ActionResult<CompanySetting>> {
  const parsed = companySettingSchema.safeParse(rawValues);
  if (!parsed.success) {
    return {
      success: false,
      message: parsed.error.issues[0]?.message ?? "Nama perusahaan tidak valid.",
    };
  }

  return withAuthAction("settings.update", async ({ accessToken }) => {
    const data = await companySettingRepository.update(
      {
        name: parsed.data.name,
        tagline: parsed.data.tagline?.trim() ? parsed.data.tagline.trim() : null,
        phone: parsed.data.phone?.trim() ? parsed.data.phone.trim() : null,
        admin_name: parsed.data.admin_name?.trim()
          ? parsed.data.admin_name.trim()
          : null,
        bank_name: parsed.data.bank_name?.trim()
          ? parsed.data.bank_name.trim()
          : null,
        bank_account_number: parsed.data.bank_account_number?.trim()
          ? parsed.data.bank_account_number.trim()
          : null,
        bank_account_name: parsed.data.bank_account_name?.trim()
          ? parsed.data.bank_account_name.trim()
          : null,
        office_address: parsed.data.office_address?.trim()
          ? parsed.data.office_address.trim()
          : null,
      },
      accessToken
    );
    revalidateCompanyBrandingCache();
    return {
      success: true,
      data,
      message: "Profil perusahaan berhasil diperbarui.",
    };
  });
}

export async function uploadCompanyLogoAction(
  formData: FormData
): Promise<ActionResult<CompanySetting>> {
  const logoEntry = formData.get("logo");
  if (!(logoEntry instanceof File) || logoEntry.size === 0) {
    return {
      success: false,
      message: "File logo wajib dipilih.",
      fieldErrors: { logo: ["File logo wajib dipilih."] },
    };
  }

  const fileError = validateAttachmentFile(logoEntry, "thumbnail");
  if (fileError) {
    return {
      success: false,
      message: fileError,
      fieldErrors: { logo: [fileError] },
    };
  }

  return withAuthAction("settings.update", async ({ accessToken }) => {
    const payload = new FormData();
    payload.append("logo", logoEntry);
    const data = await companySettingRepository.uploadLogo(
      payload,
      accessToken
    );
    revalidateCompanyBrandingCache();
    return {
      success: true,
      data,
      message: "Logo perusahaan berhasil diunggah.",
    };
  });
}

export async function deleteCompanyLogoAction(): Promise<
  ActionResult<CompanySetting>
> {
  return withAuthAction("settings.update", async ({ accessToken }) => {
    const data = await companySettingRepository.deleteLogo(accessToken);
    revalidateCompanyBrandingCache();
    return {
      success: true,
      data,
      message: "Logo perusahaan berhasil dihapus.",
    };
  });
}

export async function uploadCompanyAdminSignatureAction(
  formData: FormData
): Promise<ActionResult<CompanySetting>> {
  const signature = formData.get("signature");
  if (!(signature instanceof File) || signature.size === 0) {
    return {
      success: false,
      message: "Tanda tangan wajib dibuat terlebih dahulu.",
      fieldErrors: { signature: ["Tanda tangan wajib dibuat terlebih dahulu."] },
    };
  }
  if (signature.type !== "image/png" || signature.size > 2 * 1024 * 1024) {
    const message =
      signature.type !== "image/png"
        ? "Tanda tangan harus berformat PNG."
        : "Ukuran tanda tangan maksimal 2 MB.";
    return {
      success: false,
      message,
      fieldErrors: { signature: [message] },
    };
  }

  return withAuthAction("settings.update", async ({ accessToken }) => {
    const payload = new FormData();
    payload.append("signature", signature, "tanda-tangan-admin.png");
    const data = await companySettingRepository.uploadAdminSignature(
      payload,
      accessToken
    );
    revalidateCompanyBrandingCache();
    return {
      success: true,
      data,
      message: "Tanda tangan admin berhasil disimpan.",
    };
  });
}

export async function deleteCompanyAdminSignatureAction(): Promise<
  ActionResult<CompanySetting>
> {
  return withAuthAction("settings.update", async ({ accessToken }) => {
    const data = await companySettingRepository.deleteAdminSignature(accessToken);
    revalidateCompanyBrandingCache();
    return {
      success: true,
      data,
      message: "Tanda tangan admin berhasil dihapus.",
    };
  });
}
