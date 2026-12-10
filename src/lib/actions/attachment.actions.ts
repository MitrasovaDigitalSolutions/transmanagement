"use server";

import { revalidateTag } from "next/cache";
import { revalidateAppPaths, withAuthAction } from "@/lib/actions/action-runner";
import { serverApi } from "@/lib/http/server-api";
import type { ActionResult } from "@/types/http.types";

export async function deleteAttachmentAction(
  id: number,
  revalidatePaths: readonly string[] = []
): Promise<ActionResult> {
  return withAuthAction("media.delete", async ({ accessToken }) => {
    await serverApi.delete(`/media/${id}`, { token: accessToken });
    revalidateTag("public-schedules", { expire: 0 });
    revalidateAppPaths(["/media", "/jadwal", "/embed/jadwal", ...revalidatePaths]);
    return {
      success: true,
      data: undefined,
      message: "Lampiran berhasil dihapus.",
    };
  });
}
