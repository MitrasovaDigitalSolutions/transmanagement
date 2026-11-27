"use server";

import { revalidateAppPaths, withAuthAction } from "@/lib/actions/action-runner";
import { mediaRepository } from "@/features/media/repositories/media.repository";
import {
  mediaMetadataSchema,
  type MediaMetadataFormValues,
} from "@/features/media/schemas/media.schemas";
import type { Attachment } from "@/types/domain.types";
import type { ActionResult } from "@/types/http.types";

export async function updateMediaMetadataAction(
  id: number,
  rawValues: MediaMetadataFormValues
): Promise<ActionResult<Attachment>> {
  const parsed = mediaMetadataSchema.safeParse(rawValues);
  if (!parsed.success) {
    return {
      success: false,
      message: parsed.error.issues[0]?.message ?? "Metadata tidak valid.",
    };
  }

  return withAuthAction("media.update", async ({ accessToken }) => {
    const data = await mediaRepository.updateMetadata(
      id,
      {
        label: parsed.data.label?.trim() ? parsed.data.label.trim() : null,
        expires_at: parsed.data.expires_at?.trim()
          ? parsed.data.expires_at.trim()
          : null,
      },
      accessToken
    );

    revalidateAppPaths(["/media", "/vehicles", "/crews", "/"]);
    return {
      success: true,
      data,
      message: "Metadata media berhasil diperbarui.",
    };
  });
}
