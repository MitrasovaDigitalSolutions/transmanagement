"use client";

import { ExternalLink, Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { toDocumentProxyUrl } from "@/utils/media";

interface FileLinkProps {
  signedUrl: string;
  label?: string;
  onExpired?: () => void;
  className?: string;
}

export function FileLink({
  signedUrl,
  label = "Buka Dokumen",
  onExpired,
  className,
}: FileLinkProps): React.JSX.Element {
  const router = useRouter();
  const [checking, setChecking] = useState(false);

  const handleOpen = async (): Promise<void> => {
    const proxyUrl = toDocumentProxyUrl(signedUrl);
    if (!proxyUrl) {
      toast.error("Tautan dokumen tidak tersedia.");
      return;
    }

    setChecking(true);
    try {
      const response = await fetch(proxyUrl, { method: "GET" });
      if (response.status === 403 || response.status === 410) {
        toast.warning("Tautan dokumen kedaluwarsa, memuat ulang data...");
        onExpired?.();
        router.refresh();
        return;
      }
      if (!response.ok) {
        toast.error("Gagal membuka dokumen.");
        return;
      }

      const blob = await response.blob();
      const objectUrl = URL.createObjectURL(blob);
      window.open(objectUrl, "_blank", "noopener,noreferrer");
      window.setTimeout(() => {
        URL.revokeObjectURL(objectUrl);
      }, 60_000);
    } catch {
      toast.error("Terjadi gangguan saat memuat dokumen.");
    } finally {
      setChecking(false);
    }
  };

  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      disabled={checking}
      onClick={() => {
        void handleOpen();
      }}
      className={className}
    >
      {checking ? (
        <Loader2 className="size-3.5 animate-spin" />
      ) : (
        <ExternalLink className="size-3.5" />
      )}
      <span>{checking ? "Membuka..." : label}</span>
    </Button>
  );
}
