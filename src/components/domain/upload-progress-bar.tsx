"use client";

interface UploadProgressBarProps {
  progress: number;
}

export function UploadProgressBar({
  progress,
}: UploadProgressBarProps): React.JSX.Element {
  return (
    <div className="space-y-1">
      <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
        <div
          className="h-full rounded-full bg-primary transition-all duration-150"
          style={{ width: `${progress}%` }}
        />
      </div>
      <p className="text-right text-[11px] font-medium text-muted-foreground tabular-nums">
        Mengunggah {progress}%
      </p>
    </div>
  );
}
