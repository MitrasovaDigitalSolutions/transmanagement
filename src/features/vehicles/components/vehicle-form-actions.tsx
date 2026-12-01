"use client";

import { Loader2, Save } from "lucide-react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";

interface VehicleFormActionsProps {
  isEdit: boolean;
  isPending: boolean;
  onCancel?: () => void;
}

export function VehicleFormActions({
  isEdit,
  isPending,
  onCancel,
}: VehicleFormActionsProps): React.JSX.Element {
  const router = useRouter();

  return (
    <div className="flex items-center justify-end gap-2 border-t border-border pt-4">
      <Button
        type="button"
        variant="outline"
        onClick={() => {
          if (onCancel) {
            onCancel();
          } else {
            router.push("/vehicles");
          }
        }}
        className="h-9 rounded-xl px-4 text-xs font-semibold"
      >
        {onCancel ? "Batal" : "Kembali"}
      </Button>
      <Button
        type="submit"
        disabled={isPending}
        className="h-9 gap-1.5 rounded-xl px-5 text-xs font-semibold"
      >
        {isPending ? (
          <>
            <Loader2 className="size-3.5 animate-spin" />
            <span>Menyimpan...</span>
          </>
        ) : (
          <>
            <Save className="size-3.5" />
            <span>{isEdit ? "Simpan Perubahan" : "Simpan Kendaraan"}</span>
          </>
        )}
      </Button>
    </div>
  );
}
