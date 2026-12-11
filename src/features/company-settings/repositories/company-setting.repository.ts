import "server-only";
import { serverEnv } from "@/config/server-env";
import { COMPANY_SETTING_CACHE_TAG } from "@/features/company-settings/utils/company-brand";
import { serverApi } from "@/lib/http/server-api";
import type { CompanySetting } from "@/types/domain.types";

const COMPANY_REVALIDATE_SECONDS = 60;

const EMPTY_COMPANY_SETTING: CompanySetting = {
  name: null,
  tagline: null,
  phone: null,
  logo_url: null,
  bank_name: null,
  bank_account_number: null,
  bank_account_name: null,
  office_address: null,
};

export interface CompanySettingUpdatePayload {
  name: string;
  tagline: string | null;
  phone: string | null;
  admin_name: string | null;
  bank_name: string | null;
  bank_account_number: string | null;
  bank_account_name: string | null;
  office_address: string | null;
}

interface CompanyApiEnvelope {
  success?: boolean;
  data?: Partial<CompanySetting>;
}

function parseCompanyResponse(payload: unknown): CompanySetting {
  if (!payload || typeof payload !== "object") {
    return EMPTY_COMPANY_SETTING;
  }
  const envelope = payload as CompanyApiEnvelope;
  if (envelope.success === false || !envelope.data) {
    return EMPTY_COMPANY_SETTING;
  }
  return {
    name: typeof envelope.data.name === "string" ? envelope.data.name : null,
    tagline:
      typeof envelope.data.tagline === "string" ? envelope.data.tagline : null,
    phone:
      typeof envelope.data.phone === "string" ? envelope.data.phone : null,
    admin_name:
      typeof envelope.data.admin_name === "string"
        ? envelope.data.admin_name
        : null,
    admin_signature_url:
      typeof envelope.data.admin_signature_url === "string"
        ? envelope.data.admin_signature_url
        : null,
    logo_url:
      typeof envelope.data.logo_url === "string"
        ? envelope.data.logo_url
        : null,
    bank_name:
      typeof envelope.data.bank_name === "string"
        ? envelope.data.bank_name
        : null,
    bank_account_number:
      typeof envelope.data.bank_account_number === "string"
        ? envelope.data.bank_account_number
        : null,
    bank_account_name:
      typeof envelope.data.bank_account_name === "string"
        ? envelope.data.bank_account_name
        : null,
    office_address:
      typeof envelope.data.office_address === "string"
        ? envelope.data.office_address
        : null,
  };
}

export async function getPublicCompanySetting(): Promise<CompanySetting> {
  try {
    const response = await fetch(`${serverEnv.API_URL}/public/company`, {
      method: "GET",
      headers: { Accept: "application/json" },
      next: {
        revalidate: COMPANY_REVALIDATE_SECONDS,
        tags: [COMPANY_SETTING_CACHE_TAG],
      },
    });
    if (!response.ok) {
      return EMPTY_COMPANY_SETTING;
    }
    const payload = (await response.json()) as unknown;
    return parseCompanyResponse(payload);
  } catch {
    return EMPTY_COMPANY_SETTING;
  }
}

export const companySettingRepository = {
  get(token?: string): Promise<CompanySetting> {
    return serverApi.get<CompanySetting>("/settings/company", { token });
  },

  update(
    payload: CompanySettingUpdatePayload,
    token?: string
  ): Promise<CompanySetting> {
    return serverApi.put<CompanySetting>("/settings/company", payload, {
      token,
    });
  },

  uploadLogo(formData: FormData, token?: string): Promise<CompanySetting> {
    return serverApi.post<CompanySetting>("/settings/company/logo", formData, {
      token,
    });
  },

  deleteLogo(token?: string): Promise<CompanySetting> {
    return serverApi.delete<CompanySetting>("/settings/company/logo", {
      token,
    });
  },

  uploadAdminSignature(formData: FormData, token?: string): Promise<CompanySetting> {
    return serverApi.post<CompanySetting>(
      "/settings/company/admin-signature",
      formData,
      { token }
    );
  },

  deleteAdminSignature(token?: string): Promise<CompanySetting> {
    return serverApi.delete<CompanySetting>("/settings/company/admin-signature", {
      token,
    });
  },
};
