import { env } from "@/config/env";

export const COMPANY_SETTING_CACHE_TAG = "company-setting";

export function resolveCompanyDisplayName(
  name: string | null | undefined
): string {
  const trimmed = name?.trim();
  return trimmed && trimmed.length > 0 ? trimmed : env.NEXT_PUBLIC_APP_NAME;
}
