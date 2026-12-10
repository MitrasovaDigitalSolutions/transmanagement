import { describe, expect, it } from "vitest";
import {
  DOCUMENT_MAX_BYTES,
  THUMBNAIL_MAX_BYTES,
  VERCEL_SAFE_PDF_MAX_BYTES,
  validateAttachmentFile,
} from "@/utils/file-validation";

function makeFakeFile(name: string, type: string, size: number): File {
  const file = new File(["x"], name, { type });
  Object.defineProperty(file, "size", { value: size });
  return file;
}

describe("attachment file validation", () => {
  it("accepts valid thumbnail and photo within 5 MB", () => {
    const file = makeFakeFile("bus.webp", "image/webp", 2 * 1024 * 1024);
    expect(validateAttachmentFile(file, "thumbnail")).toBeNull();
    expect(validateAttachmentFile(file, "photo")).toBeNull();
  });

  it("rejects PDF or oversized file for thumbnail and photo", () => {
    const pdf = makeFakeFile("stnk.pdf", "application/pdf", 100_000);
    expect(validateAttachmentFile(pdf, "thumbnail")).not.toBeNull();
    expect(validateAttachmentFile(pdf, "photo")).not.toBeNull();

    const bigImg = makeFakeFile(
      "huge.jpg",
      "image/jpeg",
      THUMBNAIL_MAX_BYTES + 1
    );
    expect(validateAttachmentFile(bigImg, "thumbnail")).toContain("5 MB");
    expect(validateAttachmentFile(bigImg, "photo")).toContain("5 MB");
  });

  it("validates PDF and image limits for documents", () => {
    const validPdf = makeFakeFile("kir.pdf", "application/pdf", 2 * 1024 * 1024);
    expect(validateAttachmentFile(validPdf, "document")).toBeNull();

    const largePdf = makeFakeFile(
      "big.pdf",
      "application/pdf",
      VERCEL_SAFE_PDF_MAX_BYTES + 100
    );
    expect(validateAttachmentFile(largePdf, "document")).toContain("4,4 MB");

    const hugeImg = makeFakeFile(
      "scan.png",
      "image/png",
      DOCUMENT_MAX_BYTES + 1
    );
    expect(validateAttachmentFile(hugeImg, "document")).toContain("10 MB");
  });
});
