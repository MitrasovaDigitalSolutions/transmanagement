"use client";

import { SmartImage } from "@/components/shared/smart-image";

interface CompanySignatureCurrentPreviewProps {
  src: string | null | undefined;
  adminName?: string | null;
}

/** White paper-style signature preview card matching printed Kwitansi & SPJ documents. */
export function CompanySignatureCurrentPreview({
  src,
  adminName,
}: CompanySignatureCurrentPreviewProps): React.JSX.Element {
  const trimmedName = adminName?.trim();
  const signerLabel =
    trimmedName && trimmedName.length > 0 ? trimmedName : "Admin Operasional";

  if (!src) {
    return (
      <div className="flex min-h-24 flex-col items-center justify-center rounded-xl border border-dashed border-border bg-muted/25 p-3 text-center">
        <p className="text-xs font-semibold text-foreground">
          Belum ada tanda tangan
        </p>
        <p className="mt-0.5 text-[11px] text-muted-foreground">
          Buat tanda tangan digital untuk dicetak pada Kwitansi & SPJ.
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-border bg-white px-4 py-3 text-center shadow-2xs">
      <div className="flex h-16 items-center justify-center">
        <SmartImage
          src={src}
          alt="Tanda tangan admin yang tersimpan"
          width={180}
          height={64}
          className="max-h-14 w-auto object-contain"
        />
      </div>
      <div className="mx-auto mt-1.5 max-w-48 border-t border-slate-200 pt-1">
        <p className="truncate text-[11px] font-semibold text-slate-700">
          {signerLabel}
        </p>
      </div>
    </div>
  );
}
