import type { Metadata } from "next";
import { ErrorState } from "@/components/feedback/error-state";
import { PageHeader } from "@/components/layout/page-header";
import { CrewsTable } from "@/features/crews/components/crews-table";
import { crewsRepository } from "@/features/crews/repositories/crews.repository";
import { getAppSession } from "@/lib/auth/auth";
import type { Crew } from "@/types/domain.types";
import type { PaginationMeta } from "@/types/http.types";

export const metadata: Metadata = {
  title: "Crew",
};

interface CrewsPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

function readParam(val: string | string[] | undefined): string {
  return typeof val === "string" ? val : "";
}

export default async function CrewsPage({
  searchParams,
}: CrewsPageProps): Promise<React.JSX.Element> {
  const params = await searchParams;
  const q = readParam(params.q);
  const type = readParam(params.type);
  const status = readParam(params.status);
  const page = Number(readParam(params.page)) || 1;
  const perPage = Number(readParam(params.per_page)) || 20;

  const session = await getAppSession();
  let crews: Crew[] = [];
  let meta: PaginationMeta = {
    current_page: 1,
    last_page: 1,
    per_page: perPage,
    total: 0,
  };
  let hasError = false;

  try {
    const res = await crewsRepository.list(
      {
        q: q || undefined,
        type: type || undefined,
        status: status || undefined,
        page,
        per_page: perPage,
      },
      session?.accessToken
    );
    crews = res.data;
    meta = res.meta;
  } catch {
    hasError = true;
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Daftar Crew (Driver & Kondektur)"
        description="Kelola data awak armada, masa berlaku SIM pengemudi, dan dokumen identitas."
      />
      {hasError ? (
        <ErrorState message="Gagal memuat daftar crew dari server." />
      ) : (
        <CrewsTable
          crews={crews}
          meta={meta}
          initialSearch={q}
          initialType={type}
          initialStatus={status}
        />
      )}
    </div>
  );
}
