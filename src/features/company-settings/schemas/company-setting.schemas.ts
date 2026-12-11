import { z } from "zod";

export const companySettingSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Nama perusahaan wajib diisi.")
    .max(150, "Nama perusahaan maksimal 150 karakter."),
  tagline: z
    .string()
    .trim()
    .max(100, "Tagline maksimal 100 karakter.")
    .optional(),
  phone: z
    .string()
    .trim()
    .max(30, "Nomor telepon / WhatsApp maksimal 30 karakter.")
    .optional(),
  admin_name: z
    .string()
    .trim()
    .max(100, "Nama admin maksimal 100 karakter.")
    .optional(),
  bank_name: z
    .string()
    .trim()
    .max(100, "Nama bank maksimal 100 karakter.")
    .optional(),
  bank_account_number: z
    .string()
    .trim()
    .max(50, "Nomor rekening maksimal 50 karakter.")
    .optional(),
  bank_account_name: z
    .string()
    .trim()
    .max(150, "Nama pemilik rekening maksimal 150 karakter.")
    .optional(),
  office_address: z.string().trim().optional(),
});

export type CompanySettingFormValues = z.infer<typeof companySettingSchema>;
