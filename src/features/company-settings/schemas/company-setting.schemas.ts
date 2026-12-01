import { z } from "zod";

export const companySettingSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Nama perusahaan wajib diisi.")
    .max(150, "Nama perusahaan maksimal 150 karakter."),
});

export type CompanySettingFormValues = z.infer<typeof companySettingSchema>;
