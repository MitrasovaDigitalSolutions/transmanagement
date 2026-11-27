"use client";

import { Shield, UserCheck } from "lucide-react";
import { cn } from "@/lib/utils";
import type { CrewType } from "@/types/domain.types";

interface CrewTypeSelectorProps {
  value: CrewType;
  onChange: (value: CrewType) => void;
}

const OPTIONS = [
  {
    value: "driver" as const,
    title: "Driver",
    desc: "Pengemudi utama / cadangan (SIM wajib)",
    icon: Shield,
  },
  {
    value: "kondektur" as const,
    title: "Kondektur",
    desc: "Pendamping / asisten operasional",
    icon: UserCheck,
  },
];

export function CrewTypeSelector({
  value,
  onChange,
}: CrewTypeSelectorProps): React.JSX.Element {
  return (
    <div className="space-y-1.5">
      <span className="block text-xs font-semibold text-foreground/90">
        Posisi Crew <span className="text-rose-500">*</span>
      </span>
      <div className="grid grid-cols-2 gap-3">
        {OPTIONS.map((opt) => {
          const Icon = opt.icon;
          const active = value === opt.value;
          return (
            <button
              key={opt.value}
              type="button"
              onClick={() => {
                onChange(opt.value);
              }}
              className={cn(
                "flex items-start gap-2.5 rounded-xl border p-3 text-left transition-all",
                active
                  ? "border-primary bg-primary/8 ring-2 ring-primary/20"
                  : "border-border bg-muted/30 hover:border-ring/50"
              )}
            >
              <Icon
                className={cn(
                  "mt-0.5 size-4 shrink-0",
                  active ? "text-primary" : "text-muted-foreground"
                )}
              />
              <div className="min-w-0">
                <p className="text-xs font-bold text-foreground">{opt.title}</p>
                <p className="text-[11px] text-muted-foreground">{opt.desc}</p>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
