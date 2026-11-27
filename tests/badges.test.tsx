import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ExpiryBadge } from "@/components/domain/expiry-badge";
import { ScheduleStatusBadge } from "@/components/domain/schedule-status-badge";
import { EmptyState } from "@/components/feedback/empty-state";

describe("UI badges and states", () => {
  it("renders schedule status labels alongside colors", () => {
    render(
      <div>
        <ScheduleStatusBadge status="ready" />
        <ScheduleStatusBadge status="in_use" />
        <ScheduleStatusBadge status="maintenance" />
        <ScheduleStatusBadge status="off" />
      </div>
    );
    expect(screen.getByText("Siap")).toBeInTheDocument();
    expect(screen.getByText("Bertugas")).toBeInTheDocument();
    expect(screen.getByText("Perawatan")).toBeInTheDocument();
    expect(screen.getByText("Libur")).toBeInTheDocument();
  });

  it("renders expiry badge text states", () => {
    render(
      <div>
        <ExpiryBadge expiresAt="2020-01-01" showDate={false} />
        <ExpiryBadge expiresAt={null} />
      </div>
    );
    expect(screen.getByText("Kedaluwarsa")).toBeInTheDocument();
    expect(screen.getByText("Tidak ada batas")).toBeInTheDocument();
  });

  it("renders EmptyState title and description", () => {
    render(
      <EmptyState
        title="Data kosong"
        description="Belum ada catatan tersedia."
      />
    );
    expect(screen.getByText("Data kosong")).toBeInTheDocument();
    expect(
      screen.getByText("Belum ada catatan tersedia.")
    ).toBeInTheDocument();
  });
});
