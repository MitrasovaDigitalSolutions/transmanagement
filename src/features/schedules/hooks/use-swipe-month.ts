"use client";

import { useRef } from "react";

interface TouchOrigin {
  x: number;
  y: number;
  time: number;
}

const MIN_HORIZONTAL_PX = 64;
const MAX_VERTICAL_PX = 45;
const MAX_SWIPE_DURATION_MS = 600;
const VERTICAL_LOCK_SLOP_PX = 10;

export function detectHorizontalSwipe(
  dx: number,
  dy: number,
  elapsedMs: number
): "prev" | "next" | null {
  if (elapsedMs > MAX_SWIPE_DURATION_MS) {
    return null;
  }
  const absX = Math.abs(dx);
  const absY = Math.abs(dy);
  if (absX < MIN_HORIZONTAL_PX || absY > MAX_VERTICAL_PX) {
    return null;
  }
  if (absX < absY * 2) {
    return null;
  }
  return dx > 0 ? "prev" : "next";
}

export function useSwipeMonth(
  onPrev: () => void,
  onNext: () => void
): {
  onTouchStart: (e: React.TouchEvent) => void;
  onTouchMove: (e: React.TouchEvent) => void;
  onTouchEnd: (e: React.TouchEvent) => void;
  onTouchCancel: () => void;
} {
  const startRef = useRef<TouchOrigin | null>(null);

  const onTouchStart = (e: React.TouchEvent): void => {
    if (e.touches.length !== 1) {
      startRef.current = null;
      return;
    }
    const touch = e.touches.item(0);
    if (touch) {
      startRef.current = {
        x: touch.clientX,
        y: touch.clientY,
        time: Date.now(),
      };
    }
  };

  const onTouchMove = (e: React.TouchEvent): void => {
    const start = startRef.current;
    if (!start) {
      return;
    }
    if (e.touches.length !== 1) {
      startRef.current = null;
      return;
    }
    const touch = e.touches.item(0);
    if (!touch) {
      return;
    }
    const absX = Math.abs(touch.clientX - start.x);
    const absY = Math.abs(touch.clientY - start.y);
    if (
      (absX > VERTICAL_LOCK_SLOP_PX || absY > VERTICAL_LOCK_SLOP_PX) &&
      absY > absX
    ) {
      startRef.current = null;
    }
  };

  const onTouchCancel = (): void => {
    startRef.current = null;
  };

  const onTouchEnd = (e: React.TouchEvent): void => {
    const start = startRef.current;
    startRef.current = null;
    if (!start) {
      return;
    }
    const endTouch = e.changedTouches.item(0);
    if (!endTouch) {
      return;
    }
    const direction = detectHorizontalSwipe(
      endTouch.clientX - start.x,
      endTouch.clientY - start.y,
      Date.now() - start.time
    );
    if (direction === "prev") {
      onPrev();
    } else if (direction === "next") {
      onNext();
    }
  };

  return { onTouchStart, onTouchMove, onTouchEnd, onTouchCancel };
}
