"use client";

import { SmartImage } from "@/components/shared/smart-image";

export function CompanySignatureCurrentPreview({
  src,
}: {
  src: string | null | undefined;
}): React.JSX.Element {
  if (!src) {
    return (
      <p className="text-[11px] text-muted-foreground">
        Belum ada tanda tangan tersimpan.
      </p>
    );
  }

  return (
    <div className="flex min-w-0 items-center gap-3">
      <div className="flex h-12 w-28 shrink-0 items-center justify-center rounded-md bg-white px-2">
        <SmartImage
          src={src}
          alt="Tanda tangan admin yang tersimpan"
          width={128}
          height={48}
          className="h-9 w-24 object-contain"
        />
      </div>
      <div className="min-w-0">
        <p className="text-xs font-semibold text-foreground">Tanda tangan tersimpan</p>
        <p className="mt-0.5 text-[11px] text-muted-foreground">
          Aktif pada dokumen cetak
        </p>
      </div>
    </div>
  );
}
