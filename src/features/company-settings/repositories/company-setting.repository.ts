import "server-only";
import { serverEnv } from "@/config/server-env";
import { COMPANY_SETTING_CACHE_TAG } from "@/features/company-settings/utils/company-brand";
import { serverApi } from "@/lib/http/server-api";
import type { CompanySetting } from "@/types/domain.types";

const COMPANY_REVALIDATE_SECONDS = 60;

const EMPTY_COMPANY_SETTING: CompanySetting = {
  name: null,
  logo_url: null,
};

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
    logo_url:
      typeof envelope.data.logo_url === "string"
        ? envelope.data.logo_url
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

  updateName(name: string, token?: string): Promise<CompanySetting> {
    return serverApi.put<CompanySetting>(
      "/settings/company",
      { name },
      { token }
    );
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
};
