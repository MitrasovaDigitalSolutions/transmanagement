"use client";

import { ErrorState } from "@/components/feedback/error-state";

interface GlobalErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function GlobalError({
  error,
  reset,
}: GlobalErrorProps): React.JSX.Element {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-6">
      <div className="w-full max-w-md">
        <ErrorState
          title="Terjadi Kesalahan"
          message={error.message || "Halaman mengalami gangguan sementara."}
          onRetry={reset}
        />
      </div>
    </div>
  );
}
