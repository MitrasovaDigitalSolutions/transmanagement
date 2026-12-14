import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    refresh: vi.fn(),
    push: vi.fn(),
    replace: vi.fn(),
  }),
}));

vi.mock("@/features/company-settings/actions/company-settings.actions", () => ({
  updateCompanyNameAction: vi.fn(),
  uploadCompanyLogoAction: vi.fn(),
  deleteCompanyLogoAction: vi.fn(),
  uploadCompanyAdminSignatureAction: vi.fn(),
  deleteCompanyAdminSignatureAction: vi.fn(),
}));

import { CompanySettingsClient } from "@/features/company-settings/components/company-settings-client";
import type { CompanySetting } from "@/types/domain.types";

const initialCompany: CompanySetting = {
  name: "Mitra Sejati Trans",
  tagline: "Layanan Bus Pariwisata",
  phone: "081234567890",
  admin_name: "Raihan",
  bank_name: "BCA",
  bank_account_number: "1234567890",
  bank_account_name: "PT Mitra Sejati",
  office_address: "Surakarta",
  logo_url: null,
  admin_signature_url: null,
};

describe("CompanySettingsClient live-edit UX", () => {
  it("renders immediately editable form, updates live preview, and toggles floating unsaved bar", () => {
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });

    render(
      <QueryClientProvider client={queryClient}>
        <CompanySettingsClient initialSetting={initialCompany} />
      </QueryClientProvider>
    );

    const nameInput = screen.getByLabelText(/Nama Perusahaan/i);
    expect(nameInput).toHaveValue("Mitra Sejati Trans");
    expect(screen.queryByText("Perubahan belum disimpan")).not.toBeInTheDocument();

    fireEvent.change(nameInput, { target: { value: "Mitra Trans Jaya" } });

    expect(nameInput).toHaveValue("Mitra Trans Jaya");
    expect(screen.getByText("Perubahan belum disimpan")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Simpan" })).toBeEnabled();

    fireEvent.click(screen.getByRole("button", { name: "Batal" }));
    expect(nameInput).toHaveValue("Mitra Sejati Trans");
    expect(screen.queryByText("Perubahan belum disimpan")).not.toBeInTheDocument();
  });
});
