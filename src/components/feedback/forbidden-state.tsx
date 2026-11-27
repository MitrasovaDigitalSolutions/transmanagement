import { ShieldAlert } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

interface ForbiddenStateProps {
  backHref?: string;
}

export function ForbiddenState({
  backHref = "/",
}: ForbiddenStateProps): React.JSX.Element {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-md flex-col items-center justify-center px-4 text-center">
      <div className="mb-4 flex size-14 items-center justify-center rounded-2xl bg-amber-500/15 text-amber-600 dark:text-amber-400">
        <ShieldAlert className="size-7" />
      </div>
      <h1 className="text-xl font-extrabold tracking-tight text-foreground">
        Akses Ditolak (403)
      </h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Akun Anda tidak memiliki izin untuk membuka halaman ini. Hubungi administrator jika akses diperlukan.
      </p>
      <Button
        render={<Link href={backHref} />}
        size="sm"
        className="mt-6 rounded-xl px-5 text-xs font-semibold"
      >
        Kembali ke Halaman Utama
      </Button>
    </div>
  );
}
