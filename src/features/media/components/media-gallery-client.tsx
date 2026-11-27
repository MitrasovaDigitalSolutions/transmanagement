"use client";

import { Images } from "lucide-react";
import { useEffect, useState } from "react";
import { ConfirmDialog } from "@/components/feedback/confirm-dialog";
import { EmptyState } from "@/components/feedback/empty-state";
import { MediaCard } from "@/features/media/components/media-card";
import { MediaEditDialog } from "@/features/media/components/media-edit-dialog";
import { MediaListRow } from "@/features/media/components/media-list-row";
import { MediaPagination } from "@/features/media/components/media-pagination";
import { MediaReplaceDialog } from "@/features/media/components/media-replace-dialog";
import {
  MediaToolbar,
  type MediaViewMode,
} from "@/features/media/components/media-toolbar";
import { useCrudMutation } from "@/hooks/use-crud-mutation";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { useDeleteConfirm } from "@/hooks/use-delete-confirm";
import { useUrlFilters } from "@/hooks/use-url-filters";
import { deleteAttachmentAction } from "@/lib/actions/attachment.actions";
import { queryKeys } from "@/lib/query-keys";
import { useAuth } from "@/providers/auth-provider";
import type { Attachment } from "@/types/domain.types";
import type { PaginationMeta } from "@/types/http.types";

interface MediaGalleryClientProps {
  items: Attachment[];
  meta: PaginationMeta;
  initialSearch: string;
  initialCategory: string;
  initialOwnerType: string;
}

export function MediaGalleryClient({
  items,
  meta,
  initialSearch,
  initialCategory,
  initialOwnerType,
}: MediaGalleryClientProps): React.JSX.Element {
  const { can } = useAuth();
  const { updateFilters } = useUrlFilters();
  const [searchInput, setSearchInput] = useState(initialSearch);
  const debouncedSearch = useDebouncedValue(searchInput, 300);
  const [viewMode, setViewMode] = useState<MediaViewMode>("grid");

  const [editItem, setEditItem] = useState<Attachment | null>(null);
  const [replaceItem, setReplaceItem] = useState<Attachment | null>(null);
  const deleteConfirm = useDeleteConfirm<Attachment>();

  const canUpdate = can("media.update");
  const canDelete = can("media.delete");

  useEffect(() => {
    if (debouncedSearch !== initialSearch) {
      updateFilters({ q: debouncedSearch });
    }
  }, [debouncedSearch, initialSearch, updateFilters]);

  const deleteMutation = useCrudMutation({
    mutationFn: (id: number) => deleteAttachmentAction(id),
    invalidateKeys: [queryKeys.media.all, queryKeys.dashboard.all],
    onSuccess: () => {
      deleteConfirm.close();
    },
    onError: () => {
      deleteConfirm.close();
    },
  });

  return (
    <div className="space-y-4">
      <MediaToolbar
        search={searchInput}
        onSearchChange={setSearchInput}
        category={initialCategory}
        onCategoryChange={(val) => {
          updateFilters({ category: val });
        }}
        ownerType={initialOwnerType}
        onOwnerTypeChange={(val) => {
          updateFilters({ attachable_type: val });
        }}
        viewMode={viewMode}
        onViewModeChange={setViewMode}
        totalItems={meta.total}
      />

      {items.length === 0 ? (
        <EmptyState
          icon={<Images className="size-6" />}
          title="Belum ada media tersimpan"
          description="Unggah thumbnail atau dokumen dari halaman detail Kendaraan atau Crew."
        />
      ) : null}

      {items.length > 0 && viewMode === "grid" ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {items.map((item) => (
            <MediaCard
              key={item.id}
              item={item}
              canUpdate={canUpdate}
              canDelete={canDelete}
              onEdit={setEditItem}
              onReplace={setReplaceItem}
              onDelete={(target) => {
                deleteConfirm.requestDelete(target);
              }}
            />
          ))}
        </div>
      ) : null}

      {items.length > 0 && viewMode === "list" ? (
        <div className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card shadow-2xs">
          {items.map((item) => (
            <MediaListRow
              key={item.id}
              item={item}
              canUpdate={canUpdate}
              canDelete={canDelete}
              onEdit={setEditItem}
              onReplace={setReplaceItem}
              onDelete={(target) => {
                deleteConfirm.requestDelete(target);
              }}
            />
          ))}
        </div>
      ) : null}

      <MediaPagination
        meta={meta}
        onPageChange={(nextPage) => {
          updateFilters({ page: nextPage }, { resetPage: false });
        }}
      />

      <MediaEditDialog
        open={editItem !== null}
        onOpenChange={(open) => {
          if (!open) setEditItem(null);
        }}
        item={editItem}
      />

      <MediaReplaceDialog
        open={replaceItem !== null}
        onOpenChange={(open) => {
          if (!open) setReplaceItem(null);
        }}
        item={replaceItem}
      />

      <ConfirmDialog
        open={deleteConfirm.isOpen}
        onOpenChange={deleteConfirm.setOpen}
        title="Hapus Media?"
        description={`File "${deleteConfirm.target?.label ?? deleteConfirm.target?.original_name ?? ""}" akan dihapus permanen.`}
        isLoading={deleteMutation.isPending}
        onConfirm={() => {
          if (deleteConfirm.target) {
            deleteMutation.mutate(deleteConfirm.target.id);
          }
        }}
      />
    </div>
  );
}
