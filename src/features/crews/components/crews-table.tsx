"use client";

import { Plus } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import { ConfirmDialog } from "@/components/feedback/confirm-dialog";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/ui/data-table";
import { InfiniteScrollSentinel } from "@/components/ui/infinite-scroll-sentinel";
import { InputOption } from "@/components/ui/input-option";
import {
  deleteCrewAction,
  fetchCrewsPageAction,
} from "@/features/crews/actions/crews.actions";
import { CrewCardList } from "@/features/crews/components/crew-card-list";
import { buildCrewColumns } from "@/features/crews/components/crew-columns";
import { CrewMobileFilters } from "@/features/crews/components/crew-mobile-filters";
import { useCrudMutation } from "@/hooks/use-crud-mutation";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { useDeleteConfirm } from "@/hooks/use-delete-confirm";
import { useMobileInfiniteList } from "@/hooks/use-mobile-infinite-list";
import { useUrlFilters } from "@/hooks/use-url-filters";
import { queryKeys } from "@/lib/query-keys";
import { useAuth } from "@/providers/auth-provider";
import type { Crew } from "@/types/domain.types";
import type { PaginationMeta } from "@/types/http.types";

interface CrewsTableProps {
  crews: Crew[];
  meta: PaginationMeta;
  initialSearch: string;
  initialStatus: string;
}

const STATUS_OPTIONS = [
  { value: "", label: "Semua Status" },
  { value: "active", label: "Aktif" },
  { value: "inactive", label: "Nonaktif" },
];

export function CrewsTable({
  crews,
  meta,
  initialSearch,
  initialStatus,
}: CrewsTableProps): React.JSX.Element {
  const router = useRouter();
  const { can } = useAuth();
  const { updateFilters } = useUrlFilters();
  const [searchInput, setSearchInput] = useState(initialSearch);
  const debouncedSearch = useDebouncedValue(searchInput, 300);
  const deleteConfirm = useDeleteConfirm<Crew>();

  const canCreate = can("crews.create");
  const canDelete = can("crews.delete");

  useEffect(() => {
    if (debouncedSearch !== initialSearch) updateFilters({ q: debouncedSearch });
  }, [debouncedSearch, initialSearch, updateFilters]);

  const fetchNextPage = useCallback(
    (page: number) =>
      fetchCrewsPageAction({
        q: initialSearch || undefined,
        status: initialStatus || undefined,
        page,
        per_page: meta.per_page,
      }),
    [initialSearch, initialStatus, meta.per_page]
  );

  const mobileList = useMobileInfiniteList<Crew>({
    initialItems: crews,
    initialMeta: meta,
    resetKey: `${initialSearch}|${initialStatus}`,
    fetchPage: fetchNextPage,
  });

  const deleteMutation = useCrudMutation({
    mutationFn: (id: number) => deleteCrewAction(id),
    invalidateKeys: [queryKeys.crews.all],
    onSuccess: () => {
      deleteConfirm.close();
    },
    onError: () => {
      deleteConfirm.close();
    },
  });

  const columns = useMemo(() => buildCrewColumns(), []);

  return (
    <div className="space-y-4">
      <CrewMobileFilters
        search={searchInput}
        onSearchChange={setSearchInput}
        statusValue={initialStatus}
        onStatusChange={(val) => {
          updateFilters({ status: val });
        }}
        statusOptions={STATUS_OPTIONS}
        canCreate={canCreate}
      />

      <div className="space-y-3 md:hidden">
        <CrewCardList crews={mobileList.items} />
        <InfiniteScrollSentinel
          hasMore={mobileList.hasMore}
          isLoading={mobileList.isLoadingMore}
          error={mobileList.error}
          loadedCount={mobileList.loadedCount}
          totalCount={mobileList.total}
          itemLabel="crew"
          onLoadMore={() => {
            void mobileList.loadMore();
          }}
        />
      </div>

      <div className="hidden md:block">
        <DataTable
          columns={columns}
          data={crews}
          getRowId={(row) => String(row.id)}
          searchValue={searchInput}
          onSearchChange={setSearchInput}
          searchPlaceholder="Cari nama, NIK, atau telepon..."
          filterContent={
            <div className="w-36">
              <InputOption
                size="sm"
                searchable={false}
                value={initialStatus}
                options={STATUS_OPTIONS}
                onValueChange={(val) => {
                  updateFilters({ status: val });
                }}
              />
            </div>
          }
          toolbarRight={
            canCreate ? (
              <Button render={<Link href="/crews/new" />} size="sm" className="h-9 gap-1.5 rounded-xl px-3.5 text-xs font-semibold shadow-xs">
                <Plus className="size-4" />
                <span>Tambah Crew</span>
              </Button>
            ) : null
          }
          serverPagination={{
            page: meta.current_page,
            pageSize: meta.per_page,
            totalItems: meta.total,
            totalPages: meta.last_page,
            onPageChange: (p) => { updateFilters({ page: p }, { resetPage: false }); },
            onPageSizeChange: (size) => { updateFilters({ per_page: size, page: 1 }); },
          }}
          onRowClick={(item) => { router.push(`/crews/${item.id}`); }}
          onView={(item) => { router.push(`/crews/${item.id}`); }}
          onDelete={canDelete ? deleteConfirm.requestDelete : undefined}
          emptyTitle="Belum ada data crew"
          emptyDescription="Tambahkan data driver dan kondektur untuk penugasan jadwal."
        />
      </div>

      <ConfirmDialog
        open={deleteConfirm.isOpen}
        onOpenChange={deleteConfirm.setOpen}
        title="Hapus Crew?"
        description={`Data crew "${deleteConfirm.target?.name ?? ""}" akan dihapus permanen beserta dokumen SIM-nya.`}
        isLoading={deleteMutation.isPending}
        onConfirm={() => {
          if (deleteConfirm.target) deleteMutation.mutate(deleteConfirm.target.id);
        }}
      />
    </div>
  );
}
