"use server";

import { serverEnv } from "@/config/server-env";
import { getAppSession, signOut } from "@/lib/auth/auth";
import { apiClient } from "@/lib/http/api-client";

export async function logoutAction(): Promise<void> {
  const session = await getAppSession();

  if (session?.accessToken) {
    try {
      await apiClient.post("/auth/logout", undefined, {
        baseUrl: serverEnv.API_URL,
        token: session.accessToken,
      });
    } catch {
      // Ignore upstream errors so local sign-out always completes.
    }
  }

  await signOut({ redirectTo: "/login" });
}
