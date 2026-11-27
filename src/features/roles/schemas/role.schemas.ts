import { z } from "zod";

export const roleSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Nama role wajib diisi.")
    .max(255, "Nama role maksimal 255 karakter."),
  permissions: z.array(z.string()),
});

export type RoleFormValues = z.infer<typeof roleSchema>;
