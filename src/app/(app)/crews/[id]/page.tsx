import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/layout/page-header";
import { CrewDetailClient } from "@/features/crews/components/crew-detail-client";
import { crewsRepository } from "@/features/crews/repositories/crews.repository";
import { ApiError } from "@/lib/api-error";
import { getAppSession } from "@/lib/auth/auth";

export const metadata: Metadata = {
  title: "Detail Crew",
};

interface CrewDetailPageProps {
  params: Promise<{ id: string }>;
}

export default async function CrewDetailPage({
  params,
}: CrewDetailPageProps): Promise<React.JSX.Element> {
  const { id } = await params;
  const crewId = Number(id);
  if (!Number.isInteger(crewId) || crewId <= 0) {
    notFound();
  }

  const session = await getAppSession();
  let crew;

  try {
    crew = await crewsRepository.getById(crewId, session?.accessToken);
  } catch (error) {
    if (ApiError.isApiError(error) && error.status === 404) {
      notFound();
    }
    throw error;
  }

  return (
    <div className="space-y-6">
      <PageHeader
        backHref="/crews"
        backLabel="Daftar Crew"
        title={crew.name}
        description={
          crew.sim_type
            ? `Crew · SIM ${crew.sim_type}`
            : "Crew (Driver / Kondektur / Marketing)"
        }
      />
      <CrewDetailClient crew={crew} />
    </div>
  );
}
