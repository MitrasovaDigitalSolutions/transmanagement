import type { Metadata } from "next";
import { ForbiddenState } from "@/components/feedback/forbidden-state";
import { getDefaultHomePath } from "@/config/route-permissions";
import { getCurrentUser } from "@/lib/auth/auth";

export const metadata: Metadata = {
  title: "Akses Ditolak",
};

export default async function ForbiddenPage(): Promise<React.JSX.Element> {
  const user = await getCurrentUser();
  const home = user ? getDefaultHomePath(user.permissions) : "/login";

  return <ForbiddenState backHref={home} />;
}
