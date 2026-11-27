"use client";

import { Plus } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { ConfirmDialog } from "@/components/feedback/confirm-dialog";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/ui/data-table";
import { InputOption } from "@/components/ui/input-option";
import { deleteCrewAction } from "@/features/crews/actions/crews.actions";
import { CrewCardList } from "@/features/crews/components/crew-card-list";
import { buildCrewColumns } from "@/features/crews/components/crew-columns";
import { CrewMobileFilters } from "@/features/crews/components/crew-mobile-filters";
import { useCrudMutation } from "@/hooks/use-crud-mutation";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { useDeleteConfirm } from "@/hooks/use-delete-confirm";
import { useUrlFilters } from "@/hooks/use-url-filters";
import { queryKeys } from "@/lib/query-keys";
import { useAuth } from "@/providers/auth-provider";
import type { Crew } from "@/types/domain.types";
import type { PaginationMeta } from "@/types/http.types";

interface CrewsTableProps {
  crews: Crew[];
  meta: PaginationMeta;
  initialSearch: string;
  initialType: string;
  initialStatus: string;
}

const TYPE_OPTIONS = [
  { value: "", label: "Semua Posisi" },
  { value: "driver", label: "Driver" },
  { value: "kondektur", label: "Kondektur" },
];

const STATUS_OPTIONS = [
  { value: "", label: "Semua Status" },
  { value: "active", label: "Aktif" },
  { value: "inactive", label: "Nonaktif" },
];

export function CrewsTable({
  crews,
  meta,
  initialSearch,
  initialType,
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
        typeValue={initialType}
        onTypeChange={(val) => {
          updateFilters({ type: val });
        }}
        typeOptions={TYPE_OPTIONS}
        statusValue={initialStatus}
        onStatusChange={(val) => {
          updateFilters({ status: val });
        }}
        statusOptions={STATUS_OPTIONS}
        canCreate={canCreate}
      />

      <div className="md:hidden">
        <CrewCardList crews={crews} />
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
            <div className="flex flex-wrap items-center gap-2">
              <div className="w-36">
                <InputOption
                  size="sm"
                  searchable={false}
                  value={initialType}
                  options={TYPE_OPTIONS}
                  onValueChange={(val) => {
                    updateFilters({ type: val });
                  }}
                />
              </div>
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
            </div>
          }
          toolbarRight={
            canCreate ? (
              <Button
                render={<Link href="/crews/new" />}
                size="sm"
                className="h-9 gap-1.5 rounded-xl px-3.5 text-xs font-semibold shadow-xs"
              >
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
            onPageChange: (p) => {
              updateFilters({ page: p }, { resetPage: false });
            },
            onPageSizeChange: (size) => {
              updateFilters({ per_page: size, page: 1 });
            },
          }}
          onRowClick={(item) => {
            router.push(`/crews/${item.id}`);
          }}
          onView={(item) => {
            router.push(`/crews/${item.id}`);
          }}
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
          if (deleteConfirm.target) {
            deleteMutation.mutate(deleteConfirm.target.id);
          }
        }}
      />
    </div>
  );
}
