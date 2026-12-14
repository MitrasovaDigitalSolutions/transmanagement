import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { InfiniteScrollSentinel } from "@/components/ui/infinite-scroll-sentinel";
import { useMobileInfiniteList } from "@/hooks/use-mobile-infinite-list";
import type { ActionResult, PaginatedResult, PaginationMeta } from "@/types/http.types";

interface SampleItem {
  id: number;
  name: string;
}

interface HarnessProps {
  initialItems: SampleItem[];
  initialMeta: PaginationMeta;
  resetKey: string;
  fetchPage: (page: number) => Promise<ActionResult<PaginatedResult<SampleItem>>>;
}

function Harness({
  initialItems,
  initialMeta,
  resetKey,
  fetchPage,
}: HarnessProps): React.JSX.Element {
  const list = useMobileInfiniteList<SampleItem>({
    initialItems,
    initialMeta,
    resetKey,
    fetchPage,
  });

  return (
    <div>
      <ul>
        {list.items.map((item) => (
          <li key={item.id}>{item.name}</li>
        ))}
      </ul>
      <InfiniteScrollSentinel
        hasMore={list.hasMore}
        isLoading={list.isLoadingMore}
        error={list.error}
        loadedCount={list.loadedCount}
        totalCount={list.total}
        itemLabel="crew"
        onLoadMore={() => {
          void list.loadMore();
        }}
      />
    </div>
  );
}

describe("useMobileInfiniteList & InfiniteScrollSentinel", () => {
  it("loads next pages, deduplicates overlapping ids, and resets when filter changes", async () => {
    const fetchPage = vi.fn((page: number) =>
      Promise.resolve({
        success: true as const,
        data: {
          data: [
            { id: 2, name: "Budi Duplicate" },
            { id: page === 2 ? 3 : 4, name: "Cahyo" },
            { id: 4, name: "Deni" },
          ],
          meta: {
            current_page: 2,
            last_page: 2,
            per_page: 2,
            total: 4,
          },
        },
      })
    );

    const { rerender } = render(
      <Harness
        initialItems={[
          { id: 1, name: "Andi" },
          { id: 2, name: "Budi" },
        ]}
        initialMeta={{ current_page: 1, last_page: 2, per_page: 2, total: 4 }}
        resetKey="|active"
        fetchPage={fetchPage}
      />
    );

    expect(screen.getByText("Menampilkan 2 dari 4 crew")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Muat lebih banyak" }));

    expect(await screen.findByText("Cahyo")).toBeInTheDocument();
    expect(screen.getByText("Deni")).toBeInTheDocument();
    expect(screen.getAllByText(/Budi/)).toHaveLength(1);
    expect(screen.getByText("Semua 4 crew ditampilkan")).toBeInTheDocument();

    rerender(
      <Harness
        initialItems={[{ id: 10, name: "Eko Filtered" }]}
        initialMeta={{ current_page: 1, last_page: 1, per_page: 2, total: 1 }}
        resetKey="eko|active"
        fetchPage={fetchPage}
      />
    );

    expect(screen.getByText("Eko Filtered")).toBeInTheDocument();
    expect(screen.queryByText("Cahyo")).not.toBeInTheDocument();
    expect(screen.getByText("Semua 1 crew ditampilkan")).toBeInTheDocument();
  });

  it("shows error state and retries cleanly, plus supports IntersectionObserver", async () => {
    let observerCallback: ((entries: IntersectionObserverEntry[]) => void) | null = null;

    class MockObserver implements IntersectionObserver {
      readonly root = null;
      readonly rootMargin = "";
      readonly thresholds = [];
      constructor(cb: IntersectionObserverCallback) {
        observerCallback = (entries) => {
          cb(entries, this);
        };
      }
      observe(): void {
        /* noop */
      }
      unobserve(): void {
        /* noop */
      }
      disconnect(): void {
        /* noop */
      }
      takeRecords(): IntersectionObserverEntry[] {
        return [];
      }
    }

    vi.stubGlobal("IntersectionObserver", MockObserver);

    const fetchPage = vi
      .fn<HarnessProps["fetchPage"]>()
      .mockResolvedValueOnce({
        success: false,
        message: "Koneksi gagal sementara.",
      })
      .mockResolvedValueOnce({
        success: true,
        data: {
          data: [{ id: 3, name: "Fajar" }],
          meta: { current_page: 2, last_page: 2, per_page: 2, total: 3 },
        },
      });

    const { container } = render(
      <Harness
        initialItems={[
          { id: 1, name: "Andi" },
          { id: 2, name: "Budi" },
        ]}
        initialMeta={{ current_page: 1, last_page: 2, per_page: 2, total: 3 }}
        resetKey="|"
        fetchPage={fetchPage}
      />
    );

    const sentinelDiv = container.querySelector("div.space-y-2\\.5");
    expect(sentinelDiv).not.toBeNull();
    if (sentinelDiv) {
      Object.defineProperty(sentinelDiv, "offsetParent", {
        configurable: true,
        value: document.body,
      });
    }

    await act(async () => {
      observerCallback?.([{ isIntersecting: true } as IntersectionObserverEntry]);
      await Promise.resolve();
    });

    await waitFor(() => {
      expect(screen.getByText("Koneksi gagal sementara.")).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole("button", { name: "Coba lagi" }));
    expect(await screen.findByText("Fajar")).toBeInTheDocument();
    expect(screen.getByText("Semua 3 crew ditampilkan")).toBeInTheDocument();

    vi.unstubAllGlobals();
  });
});
