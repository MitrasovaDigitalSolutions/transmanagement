import type { Metadata } from "next";
import { ErrorState } from "@/components/feedback/error-state";
import { PageHeader } from "@/components/layout/page-header";
import { MediaGalleryClient } from "@/features/media/components/media-gallery-client";
import { mediaRepository } from "@/features/media/repositories/media.repository";
import { getAppSession } from "@/lib/auth/auth";
import type { Attachment } from "@/types/domain.types";
import type { PaginationMeta } from "@/types/http.types";

export const metadata: Metadata = {
  title: "Galeri Media",
};

interface MediaPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

function readParam(val: string | string[] | undefined): string {
  return typeof val === "string" ? val : "";
}

export default async function MediaPage({
  searchParams,
}: MediaPageProps): Promise<React.JSX.Element> {
  const params = await searchParams;
  const q = readParam(params.q);
  const category = readParam(params.category);
  const attachableType = readParam(params.attachable_type);
  const page = Number(readParam(params.page)) || 1;

  const session = await getAppSession();
  let items: Attachment[] = [];
  let meta: PaginationMeta = {
    current_page: 1,
    last_page: 1,
    per_page: 24,
    total: 0,
  };
  let hasError = false;

  try {
    const res = await mediaRepository.list(
      {
        q: q || undefined,
        category: category || undefined,
        attachable_type: attachableType || undefined,
        page,
        per_page: 24,
      },
      session?.accessToken
    );
    items = res.data;
    meta = res.meta;
  } catch {
    hasError = true;
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Galeri Media & Dokumen"
        description="Cari, periksa masa berlaku, edit metadata, atau ganti file lampiran armada dan crew."
      />
      {hasError ? (
        <ErrorState message="Gagal memuat galeri media dari server." />
      ) : (
        <MediaGalleryClient
          items={items}
          meta={meta}
          initialSearch={q}
          initialCategory={category}
          initialOwnerType={attachableType}
        />
      )}
    </div>
  );
}
