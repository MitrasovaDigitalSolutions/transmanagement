import "server-only";
import { z } from "zod";

const serverEnvSchema = z.object({
  API_URL: z
    .string()
    .trim()
    .pipe(z.url())
    .default("http://43.157.197.42:8090/api/v1"),
  AUTH_SECRET: z.string().trim().min(16).optional(),
});

function parseServerEnv(): { API_URL: string; apiOrigin: string } {
  const parsed = serverEnvSchema.safeParse({
    API_URL: process.env.API_URL ?? "http://43.157.197.42:8090/api/v1",
    AUTH_SECRET: process.env.AUTH_SECRET,
  });

  if (!parsed.success) {
    throw new Error(
      `Konfigurasi environment server tidak valid: ${parsed.error.message}`
    );
  }

  const normalizedUrl = parsed.data.API_URL.replace(/\/+$/, "");
  const apiOrigin = new URL(normalizedUrl).origin;

  return {
    API_URL: normalizedUrl,
    apiOrigin,
  };
}

export const serverEnv = parseServerEnv();
