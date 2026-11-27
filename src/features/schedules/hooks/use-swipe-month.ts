"use client";

import { useRef } from "react";

export function useSwipeMonth(
  onPrev: () => void,
  onNext: () => void
): {
  onTouchStart: (e: React.TouchEvent) => void;
  onTouchEnd: (e: React.TouchEvent) => void;
} {
  const startXRef = useRef<number | null>(null);

  const onTouchStart = (e: React.TouchEvent): void => {
    const touch = e.touches.item(0);
    if (touch) {
      startXRef.current = touch.clientX;
    }
  };

  const onTouchEnd = (e: React.TouchEvent): void => {
    if (startXRef.current === null) {
      return;
    }
    const endTouch = e.changedTouches.item(0);
    if (!endTouch) {
      startXRef.current = null;
      return;
    }
    const delta = endTouch.clientX - startXRef.current;
    startXRef.current = null;
    if (Math.abs(delta) < 48) {
      return;
    }
    if (delta > 0) {
      onPrev();
    } else {
      onNext();
    }
  };

  return { onTouchStart, onTouchEnd };
}
