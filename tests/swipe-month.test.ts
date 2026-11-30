import { describe, expect, it } from "vitest";
import { detectHorizontalSwipe } from "@/features/schedules/hooks/use-swipe-month";

describe("detectHorizontalSwipe", () => {
  it("rejects vertical scrolls with horizontal thumb drift", () => {
    expect(detectHorizontalSwipe(55, -120, 250)).toBeNull();
    expect(detectHorizontalSwipe(80, -90, 200)).toBeNull();
    expect(detectHorizontalSwipe(-75, 110, 180)).toBeNull();
  });

  it("rejects diagonal drags exceeding vertical or angle limits", () => {
    expect(detectHorizontalSwipe(70, 40, 200)).toBeNull();
    expect(detectHorizontalSwipe(120, 50, 200)).toBeNull();
  });

  it("rejects short movements and slow drags", () => {
    expect(detectHorizontalSwipe(50, 0, 150)).toBeNull();
    expect(detectHorizontalSwipe(90, 5, 800)).toBeNull();
  });

  it("accepts deliberate horizontal swipes left and right", () => {
    expect(detectHorizontalSwipe(85, 10, 200)).toBe("prev");
    expect(detectHorizontalSwipe(-85, -12, 220)).toBe("next");
  });
});
