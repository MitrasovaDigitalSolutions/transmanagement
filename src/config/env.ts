export const env = {
  NEXT_PUBLIC_APP_NAME:
    process.env.NEXT_PUBLIC_APP_NAME?.trim() ?? "TransManagement",
} as const;
