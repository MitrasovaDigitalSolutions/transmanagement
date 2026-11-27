import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/page-header";
import { ProfileClient } from "@/features/profile/components/profile-client";

export const metadata: Metadata = {
  title: "Profil Saya",
};

export default function ProfilePage(): React.JSX.Element {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Profil & Pengaturan Akun"
        description="Lihat hak akses aktif, ubah tema gelap/terang, atau keluar dari aplikasi."
      />
      <ProfileClient />
    </div>
  );
}
