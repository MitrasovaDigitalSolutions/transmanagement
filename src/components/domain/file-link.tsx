"use client";

import { Download, Loader2 } from "lucide-react";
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
  label = "Unduh Dokumen",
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
        toast.error("Gagal mengunduh dokumen.");
        return;
      }

      const blob = await response.blob();
      const objectUrl = URL.createObjectURL(blob);
      const disposition = response.headers.get("content-disposition");
      const filename = disposition?.match(/filename="?([^";]+)"?/i)?.[1];
      const anchor = document.createElement("a");
      anchor.href = objectUrl;
      anchor.download = filename ?? "dokumen";
      document.body.append(anchor);
      anchor.click();
      anchor.remove();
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
        <Download className="size-3.5" />
      )}
      <span>{checking ? "Mengunduh..." : label}</span>
    </Button>
  );
}
