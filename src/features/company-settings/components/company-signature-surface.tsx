"use client";

import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
} from "react";
import SignaturePad from "signature_pad";

export interface CompanySignatureSurfaceHandle {
  clear: () => void;
  toDataUrl: () => string | null;
}

interface CompanySignatureSurfaceProps {
  onInkChange: (hasInk: boolean) => void;
  onBeginStroke: () => void;
}

export const CompanySignatureSurface = forwardRef<
  CompanySignatureSurfaceHandle,
  CompanySignatureSurfaceProps
>(function CompanySignatureSurface(
  { onInkChange, onBeginStroke },
  forwardedRef
): React.JSX.Element {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const padRef = useRef<SignaturePad | null>(null);

  useImperativeHandle(
    forwardedRef,
    () => ({
      clear: () => {
        padRef.current?.clear();
        onInkChange(false);
      },
      toDataUrl: () => {
        const pad = padRef.current;
        return pad && !pad.isEmpty() ? pad.toDataURL("image/png") : null;
      },
    }),
    [onInkChange]
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const pad = new SignaturePad(canvas, {
      backgroundColor: "rgb(255, 255, 255)",
      penColor: "#111827",
      minWidth: 1.4,
      maxWidth: 3,
    });
    padRef.current = pad;

    const onBegin = (): void => {
      onBeginStroke();
      onInkChange(true);
    };
    const onEnd = (): void => {
      onInkChange(!pad.isEmpty());
    };
    const resizeCanvas = (): void => {
      if (canvas.offsetWidth === 0) return;
      const ratio = Math.max(window.devicePixelRatio || 1, 1);
      const strokes = pad.toData();
      canvas.width = canvas.offsetWidth * ratio;
      canvas.height = canvas.offsetHeight * ratio;
      const context = canvas.getContext("2d");
      if (context) context.scale(ratio, ratio);
      pad.clear();
      if (strokes.length > 0) pad.fromData(strokes);
    };

    pad.addEventListener("beginStroke", onBegin);
    pad.addEventListener("endStroke", onEnd);
    window.addEventListener("resize", resizeCanvas);
    const observer = new ResizeObserver(resizeCanvas);
    observer.observe(canvas);
    resizeCanvas();

    return () => {
      observer.disconnect();
      window.removeEventListener("resize", resizeCanvas);
      pad.off();
      padRef.current = null;
    };
  }, [onBeginStroke, onInkChange]);

  return (
    <div className="relative overflow-hidden rounded-xl border border-dashed border-border bg-white">
      <canvas
        ref={canvasRef}
        aria-label="Area tanda tangan admin"
        className="h-40 w-full touch-none sm:h-44"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-6 bottom-7 border-b border-dashed border-slate-300/80"
      />
    </div>
  );
});
