"use client";

import { Check, Code2, Copy, ExternalLink, Globe } from "lucide-react";
import { useState, useSyncExternalStore } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  buildEmbedSnippet,
  LANDING_PAGE_URL,
} from "@/features/public-schedules/utils/public-schedule-helpers";

const emptySubscribe = (): (() => void) => () => undefined;

export function PublicScheduleEmbedCard(): React.JSX.Element {
  const [copiedType, setCopiedType] = useState<"url" | "embed" | null>(null);
  const origin = useSyncExternalStore(
    emptySubscribe,
    () => window.location.origin,
    () => LANDING_PAGE_URL
  );

  const publicUrl = `${origin}/jadwal`;
  const embedUrl = `${origin}/embed/jadwal`;
  const embedSnippet = buildEmbedSnippet(origin);

  const handleCopy = async (
    value: string,
    type: "url" | "embed",
    label: string
  ): Promise<void> => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedType(type);
      toast.success(`${label} berhasil disalin.`);
      window.setTimeout(() => {
        setCopiedType((prev) => (prev === type ? null : prev));
      }, 2000);
    } catch {
      toast.error("Gagal menyalin ke clipboard.");
    }
  };

  return (
    <Card className="space-y-4 rounded-2xl border border-border bg-card p-5 shadow-2xs">
      <div className="space-y-1">
        <div className="flex items-center gap-2">
          <Globe className="size-4 text-primary" />
          <h2 className="text-sm font-extrabold text-foreground">
            Integrasi Landing Page & Tautan Publik
          </h2>
        </div>
        <p className="text-xs text-muted-foreground">
          Gunakan tautan langsung untuk tombol navigasi/WhatsApp atau kode
          embed untuk menampilkan jadwal di{" "}
          <span className="font-semibold text-foreground">
            trans.kspmitrasejatipersada.com
          </span>
          .
        </p>
      </div>

      <div className="space-y-1.5">
        <p className="text-xs font-bold text-foreground">
          Tautan Halaman Jadwal Publik
        </p>
        <div className="flex flex-wrap items-center gap-2">
          <code className="min-w-0 flex-1 truncate rounded-xl border border-border bg-muted/50 px-3 py-2 font-mono text-xs text-foreground">
            {publicUrl}
          </code>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => {
              void handleCopy(publicUrl, "url", "Tautan jadwal publik");
            }}
            className="h-9 gap-1.5 rounded-xl text-xs font-semibold"
          >
            {copiedType === "url" ? (
              <Check className="size-3.5 text-emerald-500" />
            ) : (
              <Copy className="size-3.5" />
            )}
            <span>Salin Link</span>
          </Button>
          <Button
            render={<a href={publicUrl} target="_blank" rel="noreferrer" />}
            variant="outline"
            size="sm"
            className="h-9 gap-1.5 rounded-xl text-xs font-semibold"
          >
            <ExternalLink className="size-3.5" />
            <span>Buka</span>
          </Button>
        </div>
      </div>

      <div className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-foreground">
            <Code2 className="size-3.5 text-primary" />
            Kode Embed Iframe (Auto-Height)
          </span>
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                void handleCopy(embedSnippet, "embed", "Kode embed iframe");
              }}
              className="h-8 gap-1.5 rounded-xl text-xs font-semibold"
            >
              {copiedType === "embed" ? (
                <Check className="size-3.5 text-emerald-500" />
              ) : (
                <Copy className="size-3.5" />
              )}
              <span>Salin Kode</span>
            </Button>
            <Button
              render={<a href={embedUrl} target="_blank" rel="noreferrer" />}
              variant="ghost"
              size="sm"
              className="h-8 gap-1.5 rounded-xl text-xs font-semibold"
            >
              <ExternalLink className="size-3.5" />
              <span>Preview Embed</span>
            </Button>
          </div>
        </div>

        <pre className="overflow-x-auto rounded-xl border border-border bg-muted/40 p-3 font-mono text-[11px] leading-relaxed text-foreground">
          <code>{embedSnippet}</code>
        </pre>
      </div>
    </Card>
  );
}
