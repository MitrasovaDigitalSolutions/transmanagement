"use server";

import { revalidateAppPaths, withAuthAction } from "@/lib/actions/action-runner";
import { serverApi } from "@/lib/http/server-api";
import {
  profileSchema,
  type ProfileFormValues,
} from "@/features/profile/schemas/profile.schemas";
import type { User } from "@/types/domain.types";
import type { ActionResult } from "@/types/http.types";

export async function updateOwnProfileAction(
  rawValues: ProfileFormValues
): Promise<ActionResult<User>> {
  const parsed = profileSchema.safeParse(rawValues);
  if (!parsed.success) {
    return {
      success: false,
      message: parsed.error.issues[0]?.message ?? "Data profil tidak valid.",
    };
  }

  return withAuthAction("users.update", async ({ accessToken, user }) => {
    const data = await serverApi.put<User>(
      `/users/${user.id}`,
      {
        name: parsed.data.name,
        email: parsed.data.email,
        password: parsed.data.password || undefined,
      },
      { token: accessToken }
    );

    revalidateAppPaths(["/profile", "/users"]);
    return {
      success: true,
      data,
      message: "Profil berhasil diperbarui.",
    };
  });
}
