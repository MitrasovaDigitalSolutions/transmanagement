import type { AttachmentCategory } from "@/types/domain.types";

export const THUMBNAIL_MIME_TYPES = [
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
] as const;

export const DOCUMENT_MIME_TYPES = [
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
  "application/pdf",
] as const;

export const THUMBNAIL_MAX_BYTES = 5 * 1024 * 1024;
export const DOCUMENT_MAX_BYTES = 10 * 1024 * 1024;
export const VERCEL_SAFE_PDF_MAX_BYTES = Math.floor(4.4 * 1024 * 1024);

export const THUMBNAIL_ACCEPT = ".jpg,.jpeg,.png,.webp";
export const DOCUMENT_ACCEPT = ".jpg,.jpeg,.png,.webp,.pdf";

export function isImageFile(file: File): boolean {
  return file.type.startsWith("image/");
}

export function validateAttachmentFile(
  file: File,
  category: AttachmentCategory
): string | null {
  const mime = file.type.toLowerCase();
  const ext = file.name.split(".").pop()?.toLowerCase() ?? "";

  if (category === "thumbnail" || category === "photo") {
    const label = category === "photo" ? "Foto" : "Thumbnail";
    const allowedExt = ["jpg", "jpeg", "png", "webp"];
    const validMime = THUMBNAIL_MIME_TYPES.some((t) => t === mime);
    if (!validMime && !allowedExt.includes(ext)) {
      return `${label} harus berformat JPG, JPEG, PNG, atau WEBP.`;
    }
    if (file.size > THUMBNAIL_MAX_BYTES) {
      return `Ukuran ${label.toLowerCase()} maksimal 5 MB.`;
    }
    return null;
  }

  const allowedExt = ["jpg", "jpeg", "png", "webp", "pdf"];
  const validMime = DOCUMENT_MIME_TYPES.some((t) => t === mime);
  if (!validMime && !allowedExt.includes(ext)) {
    return "Dokumen harus berformat JPG, JPEG, PNG, WEBP, atau PDF.";
  }

  if (file.size > DOCUMENT_MAX_BYTES) {
    return "Ukuran dokumen maksimal 10 MB.";
  }

  const isPdf = mime === "application/pdf" || ext === "pdf";
  if (isPdf && file.size > VERCEL_SAFE_PDF_MAX_BYTES) {
    return "Dokumen PDF melebihi batas upload server (4,4 MB). Kompres PDF terlebih dahulu.";
  }

  return null;
}
