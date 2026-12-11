import { describe, expect, it } from "vitest";
import { env } from "@/config/env";
import { getRequiredPermission } from "@/config/route-permissions";
import { companySettingSchema } from "@/features/company-settings/schemas/company-setting.schemas";
import { resolveCompanyDisplayName } from "@/features/company-settings/utils/company-brand";
import { formatModuleLabel } from "@/utils/format";

describe("company settings domain & helpers", () => {
  it("validates company name and phone length constraints", () => {
    expect(companySettingSchema.safeParse({ name: "PT Mitra Trans" }).success).toBe(
      true
    );
    expect(companySettingSchema.safeParse({ name: "   " }).success).toBe(false);
    expect(
      companySettingSchema.safeParse({ name: "a".repeat(150) }).success
    ).toBe(true);
    expect(
      companySettingSchema.safeParse({ name: "a".repeat(151) }).success
    ).toBe(false);
    expect(
      companySettingSchema.safeParse({
        name: "PT Mitra Trans",
        phone: "081234567890",
      }).success
    ).toBe(true);
    expect(
      companySettingSchema.safeParse({
        name: "PT Mitra Trans",
        phone: "1".repeat(31),
      }).success
    ).toBe(false);
  });

  it("validates optional admin name for print documents", () => {
    expect(
      companySettingSchema.safeParse({
        name: "PT Mitra Trans",
        admin_name: "Admin Operasional",
      }).success
    ).toBe(true);
    expect(
      companySettingSchema.safeParse({
        name: "PT Mitra Trans",
        admin_name: "a".repeat(101),
      }).success
    ).toBe(false);
  });

  it("resolves company display name with fallback to app default", () => {
    expect(resolveCompanyDisplayName("  PT Mitra Sejati  ")).toBe(
      "PT Mitra Sejati"
    );
    expect(resolveCompanyDisplayName(null)).toBe(env.NEXT_PUBLIC_APP_NAME);
    expect(resolveCompanyDisplayName("   ")).toBe(env.NEXT_PUBLIC_APP_NAME);
  });

  it("maps settings route permission and module label", () => {
    expect(getRequiredPermission("/settings/company")).toBe("settings.update");
    expect(formatModuleLabel("settings")).toBe("Pengaturan");
  });
});
