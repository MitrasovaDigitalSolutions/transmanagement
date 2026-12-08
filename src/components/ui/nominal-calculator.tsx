"use client";

import { Calculator, Check, Delete, X } from "lucide-react";
import type * as React from "react";
import { useEffect, useMemo, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { formatRupiah } from "@/utils/format";

type Token =
  | { type: "number"; value: number }
  | { type: "op"; value: "+" | "-" | "*" | "/" }
  | { type: "paren"; value: "(" | ")" };

function tokenize(expr: string): Token[] | null {
  const tokens: Token[] = [];
  let i = 0;

  while (i < expr.length) {
    const ch = expr.charAt(i);
    if (/\d|\./.test(ch)) {
      let numStr = "";
      let dotCount = 0;
      while (i < expr.length && /\d|\./.test(expr.charAt(i))) {
        const c = expr.charAt(i);
        if (c === ".") dotCount += 1;
        numStr += c;
        i += 1;
      }
      if (dotCount > 1 || numStr === ".") return null;
      const parsed = Number(numStr);
      if (!Number.isFinite(parsed)) return null;
      tokens.push({ type: "number", value: parsed });
      continue;
    }

    if (ch === "+" || ch === "-" || ch === "*" || ch === "/") {
      tokens.push({ type: "op", value: ch });
      i += 1;
      continue;
    }

    if (ch === "(" || ch === ")") {
      tokens.push({ type: "paren", value: ch });
      i += 1;
      continue;
    }

    return null;
  }

  return tokens;
}

function parseTokens(tokens: Token[]): number | null {
  let pos = 0;

  const peek = (): Token | undefined => tokens[pos];
  const consume = (): Token | undefined => {
    const t = tokens[pos];
    pos += 1;
    return t;
  };

  const parseExpression = (): number | null => {
    let left = parseTerm();
    if (left === null) return null;

    let next = peek();
    while (next?.type === "op" && (next.value === "+" || next.value === "-")) {
      consume();
      const right = parseTerm();
      if (right === null) return null;
      left = next.value === "+" ? left + right : left - right;
      next = peek();
    }
    return left;
  };

  const parseTerm = (): number | null => {
    let left = parseFactor();
    if (left === null) return null;

    let next = peek();
    while (next?.type === "op" && (next.value === "*" || next.value === "/")) {
      consume();
      const right = parseFactor();
      if (right === null) return null;
      if (next.value === "/" && right === 0) return null;
      left = next.value === "*" ? left * right : left / right;
      next = peek();
    }
    return left;
  };

  const parseFactor = (): number | null => {
    const token = peek();
    if (!token) return null;

    if (token.type === "op" && (token.value === "+" || token.value === "-")) {
      consume();
      const val = parseFactor();
      if (val === null) return null;
      return token.value === "-" ? -val : val;
    }

    if (token.type === "number") {
      consume();
      return token.value;
    }

    if (token.type === "paren" && token.value === "(") {
      consume();
      const val = parseExpression();
      if (val === null) return null;
      const closing = consume();
      if (closing?.type !== "paren" || closing.value !== ")") return null;
      return val;
    }

    return null;
  };

  const result = parseExpression();
  if (result === null || pos !== tokens.length || !Number.isFinite(result)) {
    return null;
  }
  return result;
}

export function safeEvaluateMathExpression(input: string): number | null {
  if (!input.trim()) return null;

  let sanitized = input
    .replace(/×/g, "*")
    .replace(/÷/g, "/")
    .replace(/[xX]/g, "*")
    .replace(/\s+/g, "");

  // Strip Indonesian thousand separator dots (e.g. 1.000.000)
  sanitized = sanitized.replace(/(\d)\.(\d{3})(?!\d)/g, "$1$2");
  sanitized = sanitized.replace(/(\d)\.(\d{3})(?!\d)/g, "$1$2");
  sanitized = sanitized.replace(/,/g, ".");

  if (!/^[\d+\-*/().]+$/.test(sanitized)) {
    return null;
  }

  const tokens = tokenize(sanitized);
  if (!tokens || tokens.length === 0) return null;

  const result = parseTokens(tokens);
  if (result === null || result < 0) return null;
  return Math.round(result);
}

interface KeypadKey {
  label: string;
  action: string;
  tone: "default" | "operator" | "danger" | "backspace";
}

const KEYPAD_KEYS: readonly KeypadKey[] = [
  { label: "C", action: "clear", tone: "danger" },
  { label: "(", action: "(", tone: "default" },
  { label: ")", action: ")", tone: "default" },
  { label: "÷", action: " / ", tone: "operator" },
  { label: "7", action: "7", tone: "default" },
  { label: "8", action: "8", tone: "default" },
  { label: "9", action: "9", tone: "default" },
  { label: "×", action: " * ", tone: "operator" },
  { label: "4", action: "4", tone: "default" },
  { label: "5", action: "5", tone: "default" },
  { label: "6", action: "6", tone: "default" },
  { label: "-", action: " - ", tone: "operator" },
  { label: "1", action: "1", tone: "default" },
  { label: "2", action: "2", tone: "default" },
  { label: "3", action: "3", tone: "default" },
  { label: "+", action: " + ", tone: "operator" },
  { label: "0", action: "0", tone: "default" },
  { label: "000", action: "000", tone: "default" },
  { label: ".", action: ".", tone: "default" },
  { label: "Hapus", action: "backspace", tone: "backspace" },
];

export interface NominalCalculatorProps {
  value?: number | null;
  onApply: (val: number) => void;
  disabled?: boolean;
  className?: string;
  align?: "start" | "center" | "end";
}

export function NominalCalculator({
  value,
  onApply,
  disabled = false,
  className,
  align = "end",
}: NominalCalculatorProps): React.JSX.Element | null {
  const [open, setOpen] = useState(false);
  const [expression, setExpression] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  const handleOpenChange = (nextOpen: boolean): void => {
    setOpen(nextOpen);
    if (nextOpen) {
      setExpression(value && value > 0 ? String(value) : "");
    }
  };

  useEffect(() => {
    if (!open) return;
    const timer = setTimeout(() => {
      if (inputRef.current) {
        inputRef.current.focus();
        inputRef.current.select();
      }
    }, 50);
    return () => {
      clearTimeout(timer);
    };
  }, [open]);

  const calculatedResult = useMemo(
    () => safeEvaluateMathExpression(expression),
    [expression]
  );

  const handleApply = (): void => {
    if (calculatedResult !== null) {
      onApply(calculatedResult);
      setOpen(false);
    }
  };

  const handleKeyPress = (key: KeypadKey): void => {
    if (key.action === "clear") {
      setExpression("");
    } else if (key.action === "backspace") {
      setExpression((prev) => prev.slice(0, -1));
    } else {
      setExpression((prev) => prev + key.action);
    }
    inputRef.current?.focus();
  };

  const handleInputKeyDown = (
    e: React.KeyboardEvent<HTMLInputElement>
  ): void => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleApply();
    } else if (e.key === "Escape") {
      e.preventDefault();
      setOpen(false);
    }
  };

  if (disabled) return null;

  let resultText = "Rp 0";
  if (calculatedResult !== null) {
    resultText = formatRupiah(calculatedResult);
  } else if (expression) {
    resultText = "Menghitung...";
  }

  return (
    <Popover open={open} onOpenChange={handleOpenChange}>
      <PopoverTrigger
        type="button"
        tabIndex={-1}
        aria-label="Buka kalkulator cepat"
        title="Buka Kalkulator Hitung Cepat"
        className={cn(
          "flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-primary",
          open && "bg-primary/10 text-primary",
          className
        )}
      >
        <Calculator className="size-3.5" />
      </PopoverTrigger>

      <PopoverContent
        align={align}
        className="w-72 space-y-2.5 rounded-2xl p-3 shadow-2xl sm:w-80"
      >
        <div className="flex items-center justify-between border-b border-border pb-2">
          <div className="flex items-center gap-1.5">
            <div className="flex size-6 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <Calculator className="size-3.5" />
            </div>
            <span className="text-xs font-bold text-foreground">
              Kalkulator Cepat
            </span>
          </div>
          <button
            type="button"
            aria-label="Tutup kalkulator"
            onClick={() => {
              setOpen(false);
            }}
            className="cursor-pointer rounded-md p-0.5 text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            <X className="size-3.5" />
          </button>
        </div>

        <div className="space-y-1.5 rounded-xl border border-border bg-muted/40 p-2.5">
          <input
            ref={inputRef}
            type="text"
            value={expression}
            onChange={(e) => {
              setExpression(e.target.value);
            }}
            onKeyDown={handleInputKeyDown}
            placeholder="Ketik rumus: 1500000 * 2..."
            className="w-full border-b border-border bg-transparent pb-1 font-mono text-xs font-medium text-foreground placeholder:text-muted-foreground focus:outline-none"
          />

          <div className="flex min-h-5 items-center justify-between pt-0.5">
            <span className="text-[10px] font-semibold text-muted-foreground uppercase">
              Hasil:
            </span>
            <span
              className={cn(
                "font-mono text-xs font-extrabold transition-colors",
                calculatedResult !== null
                  ? "text-primary"
                  : "text-muted-foreground"
              )}
            >
              {resultText}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-4 gap-1.5 text-xs font-semibold">
          {KEYPAD_KEYS.map((key) => (
            <button
              key={key.label}
              type="button"
              onMouseDown={(e) => {
                e.preventDefault();
              }}
              onClick={() => {
                handleKeyPress(key);
              }}
              title={key.tone === "backspace" ? "Hapus karakter terakhir" : undefined}
              className={cn(
                "flex h-9 cursor-pointer items-center justify-center rounded-lg font-mono transition-all active:scale-95 sm:h-8",
                key.tone === "danger" &&
                  "bg-rose-500/10 font-bold text-rose-600 hover:bg-rose-500/20 dark:text-rose-400",
                key.tone === "operator" &&
                  "bg-primary/10 font-bold text-primary hover:bg-primary/20",
                (key.tone === "default" || key.tone === "backspace") &&
                  "bg-muted text-foreground hover:bg-muted/80",
                key.label === "000" && "text-[11px]"
              )}
            >
              {key.tone === "backspace" ? (
                <Delete className="size-3.5" />
              ) : (
                key.label
              )}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 border-t border-border pt-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => {
              setOpen(false);
            }}
            className="h-8 flex-1 rounded-xl text-xs"
          >
            Batal
          </Button>
          <Button
            type="button"
            size="sm"
            onClick={handleApply}
            disabled={calculatedResult === null}
            className="h-8 flex-1 gap-1.5 rounded-xl text-xs font-bold"
          >
            <Check className="size-3.5" />
            <span>Terapkan</span>
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  );
}
