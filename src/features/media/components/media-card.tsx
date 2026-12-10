"use client";

import { FileText, Pencil, RefreshCw, Trash2 } from "lucide-react";
import Link from "next/link";
import { ExpiryBadge } from "@/components/domain/expiry-badge";
import { FileLink } from "@/components/domain/file-link";
import { SmartImage } from "@/components/shared/smart-image";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { Attachment } from "@/types/domain.types";
import { formatFileSize } from "@/utils/format";
import { toStorageProxyUrl } from "@/utils/media";

interface MediaCardProps {
  item: Attachment;
  canUpdate: boolean;
  canDelete: boolean;
  onEdit: (item: Attachment) => void;
  onReplace: (item: Attachment) => void;
  onDelete: (item: Attachment) => void;
}

export function MediaCard({
  item,
  canUpdate,
  canDelete,
  onEdit,
  onReplace,
  onDelete,
}: MediaCardProps): React.JSX.Element {
  const isPublicImage =
    item.category === "thumbnail" || item.category === "photo";
  const thumbSrc = isPublicImage ? toStorageProxyUrl(item.url) : null;
  const ownerHref = item.owner
    ? `/${item.owner.type === "vehicle" ? "vehicles" : "crews"}/${item.owner.id}`
    : null;

  let badgeLabel = "Dokumen";
  if (item.category === "thumbnail") badgeLabel = "Thumbnail";
  else if (item.category === "photo") badgeLabel = "Foto";

  return (
    <div className="flex flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-2xs transition-all hover:border-primary/40">
      <div className="relative flex aspect-4/3 w-full items-center justify-center overflow-hidden border-b border-border bg-muted/60">
        {isPublicImage && thumbSrc ? (
          <SmartImage
            src={thumbSrc}
            alt={item.label ?? item.original_name}
            fill
            sizes="(max-width: 768px) 50vw, 25vw"
            className="object-cover"
          />
        ) : (
          <div className="flex flex-col items-center gap-2 p-4 text-center">
            <div className="flex size-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
              <FileText className="size-6" />
            </div>
            <FileLink
              signedUrl={item.url}
              label="Buka Dokumen"
              className="h-7 rounded-lg px-2.5 text-[11px]"
            />
          </div>
        )}

        <Badge
          variant={isPublicImage ? "info" : "secondary"}
          className="absolute top-2.5 left-2.5 text-[10px]"
        >
          {badgeLabel}
        </Badge>
      </div>

      <div className="flex flex-1 flex-col justify-between gap-2.5 p-3.5">
        <div className="space-y-1">
          <p className="truncate text-xs font-bold text-foreground">
            {item.label ?? item.original_name}
          </p>
          <p className="truncate text-[11px] text-muted-foreground">
            {item.original_name} · {formatFileSize(item.size)}
          </p>
          {item.owner ? (
            <div className="pt-0.5 text-[11px]">
              <span className="text-muted-foreground">
                {item.owner.type === "vehicle" ? "Kendaraan: " : "Crew: "}
              </span>
              {ownerHref ? (
                <Link
                  href={ownerHref}
                  className="font-semibold text-primary hover:underline"
                >
                  {item.owner.name ?? "Pemilik dihapus"}
                </Link>
              ) : (
                <span>{item.owner.name ?? "Pemilik dihapus"}</span>
              )}
            </div>
          ) : null}
          {!isPublicImage ? (
            <div className="pt-1">
              <ExpiryBadge expiresAt={item.expires_at} />
            </div>
          ) : null}
        </div>

        {canUpdate || canDelete ? (
          <div className="flex items-center gap-1 border-t border-border pt-2.5">
            {canUpdate ? (
              <>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    onReplace(item);
                  }}
                  className="h-7 flex-1 gap-1 rounded-lg px-2 text-[11px] font-semibold"
                >
                  <RefreshCw className="size-3" />
                  <span>Ganti</span>
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  aria-label="Edit metadata"
                  onClick={() => {
                    onEdit(item);
                  }}
                  className="size-7 rounded-lg"
                >
                  <Pencil className="size-3.5" />
                </Button>
              </>
            ) : null}
            {canDelete ? (
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                aria-label="Hapus media"
                onClick={() => {
                  onDelete(item);
                }}
                className="size-7 rounded-lg text-rose-600 hover:bg-rose-50 hover:text-rose-700 dark:text-rose-400 dark:hover:bg-rose-950/60"
              >
                <Trash2 className="size-3.5" />
              </Button>
            ) : null}
          </div>
        ) : null}
      </div>
    </div>
  );
}
