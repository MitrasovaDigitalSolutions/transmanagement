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
    const data = await companySettingRepository.updateName(
      parsed.data.name,
      accessToken
    );
    revalidateCompanyBrandingCache();
    return {
      success: true,
      data,
      message: "Nama perusahaan berhasil diperbarui.",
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
