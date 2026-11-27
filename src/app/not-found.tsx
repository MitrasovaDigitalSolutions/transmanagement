import { Bus } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFound(): React.JSX.Element {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-4 text-center">
      <div className="mb-4 flex size-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
        <Bus className="size-7" />
      </div>
      <h1 className="text-2xl font-extrabold tracking-tight text-foreground">
        Halaman Tidak Ditemukan
      </h1>
      <p className="mt-2 max-w-sm text-sm text-muted-foreground">
        Tautan yang Anda buka tidak tersedia atau sudah dipindahkan.
      </p>
      <Button
        render={<Link href="/" />}
        size="sm"
        className="mt-6 rounded-xl px-5 text-xs font-semibold"
      >
        Kembali ke Beranda
      </Button>
    </div>
  );
}
