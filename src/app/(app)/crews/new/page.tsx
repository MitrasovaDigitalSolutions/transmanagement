import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/page-header";
import { CrewForm } from "@/features/crews/components/crew-form";

export const metadata: Metadata = {
  title: "Tambah Crew",
};

export default function NewCrewPage(): React.JSX.Element {
  return (
    <div className="space-y-6">
      <PageHeader
        backHref="/crews"
        backLabel="Daftar Crew"
        title="Tambah Crew Baru"
        description="Daftarkan driver atau kondektur baru. Foto SIM dapat diunggah setelah data tersimpan."
      />
      <CrewForm />
    </div>
  );
}
