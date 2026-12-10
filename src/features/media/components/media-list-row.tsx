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

interface MediaListRowProps {
  item: Attachment;
  canUpdate: boolean;
  canDelete: boolean;
  onEdit: (item: Attachment) => void;
  onReplace: (item: Attachment) => void;
  onDelete: (item: Attachment) => void;
}

export function MediaListRow({
  item,
  canUpdate,
  canDelete,
  onEdit,
  onReplace,
  onDelete,
}: MediaListRowProps): React.JSX.Element {
  const isPublicImage =
    item.category === "thumbnail" || item.category === "photo";
  const thumb = isPublicImage ? toStorageProxyUrl(item.url) : null;
  let badgeLabel = "Dokumen";
  if (item.category === "thumbnail") badgeLabel = "Thumbnail";
  else if (item.category === "photo") badgeLabel = "Foto";
  const ownerHref = item.owner
    ? `/${item.owner.type === "vehicle" ? "vehicles" : "crews"}/${item.owner.id}`
    : null;

  return (
    <div className="flex flex-col justify-between gap-3 p-3.5 sm:flex-row sm:items-center">
      <div className="flex min-w-0 items-center gap-3">
        {thumb ? (
          <SmartImage
            src={thumb}
            alt={item.label ?? item.original_name}
            width={44}
            height={44}
            className="size-11 shrink-0 rounded-xl border border-border object-cover"
          />
        ) : (
          <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <FileText className="size-5" />
          </div>
        )}
        <div className="min-w-0 space-y-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="truncate text-xs font-bold text-foreground">
              {item.label ?? item.original_name}
            </span>
            <Badge variant="outline" className="text-[10px]">
              {badgeLabel}
            </Badge>
          </div>
          <p className="truncate text-[11px] text-muted-foreground">
            {item.original_name} · {formatFileSize(item.size)}
            {item.owner && ownerHref ? (
              <>
                {" · "}
                <Link
                  href={ownerHref}
                  className="font-semibold text-primary hover:underline"
                >
                  {item.owner.name ?? "Pemilik dihapus"}
                </Link>
              </>
            ) : null}
          </p>
          {item.category === "document" ? (
            <ExpiryBadge expiresAt={item.expires_at} />
          ) : null}
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-1.5 self-end sm:self-center">
        {item.category === "document" ? (
          <FileLink
            signedUrl={item.url}
            label="Buka"
            className="h-8 rounded-lg px-2.5 text-xs"
          />
        ) : null}
        {canUpdate ? (
          <>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                onReplace(item);
              }}
              className="h-8 gap-1 rounded-lg px-2.5 text-xs"
            >
              <RefreshCw className="size-3.5" />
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
            className="text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/60"
          >
            <Trash2 className="size-3.5" />
          </Button>
        ) : null}
      </div>
    </div>
  );
}
