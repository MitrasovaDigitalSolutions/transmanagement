"use client";

import { Monitor, Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

const THEME_MODES = [
  { value: "light", label: "Terang", icon: Sun },
  { value: "dark", label: "Gelap", icon: Moon },
  { value: "system", label: "Ikuti Sistem", icon: Monitor },
] as const;

export function ProfileThemeSelector(): React.JSX.Element {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const id = window.requestAnimationFrame(() => {
      setMounted(true);
    });
    return () => {
      window.cancelAnimationFrame(id);
    };
  }, []);

  return (
    <div className="mt-4 space-y-2">
      <p className="text-xs font-bold text-foreground">Tema Tampilan</p>
      <div className="grid grid-cols-3 gap-2">
        {THEME_MODES.map((item) => {
          const Icon = item.icon;
          const active = mounted && theme === item.value;
          return (
            <button
              key={item.value}
              type="button"
              onClick={() => {
                setTheme(item.value);
              }}
              className={cn(
                "flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition-colors",
                active
                  ? "border-primary bg-primary/10 text-primary"
                  : "border-border bg-muted/40 text-muted-foreground hover:text-foreground"
              )}
            >
              <Icon className="size-3.5" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
