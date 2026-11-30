"use client";

import { useEffect } from "react";

export function useEmbedAutoResize(enabled: boolean): void {
  useEffect(() => {
    if (!enabled || typeof window === "undefined") return;
    if (window.parent === window) return;

    let rafId = 0;

    const sendHeight = (): void => {
      window.cancelAnimationFrame(rafId);
      rafId = window.requestAnimationFrame(() => {
        const height = document.documentElement.scrollHeight;
        window.parent.postMessage({ type: "TM_EMBED_HEIGHT", height }, "*");
      });
    };

    sendHeight();
    const observer = new ResizeObserver(sendHeight);
    observer.observe(document.documentElement);
    window.addEventListener("resize", sendHeight);

    return () => {
      window.cancelAnimationFrame(rafId);
      observer.disconnect();
      window.removeEventListener("resize", sendHeight);
    };
  }, [enabled]);
}
