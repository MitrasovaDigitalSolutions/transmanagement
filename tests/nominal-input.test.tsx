import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { safeEvaluateMathExpression } from "@/components/ui/nominal-calculator";
import { formatNominal, NominalInput } from "@/components/ui/nominal-input";

describe("formatNominal", () => {
  it("formats numbers with Indonesian thousand separators", () => {
    expect(formatNominal(5000000)).toBe("5.000.000");
    expect(formatNominal("1250000")).toBe("1.250.000");
    expect(formatNominal(0)).toBe("0");
    expect(formatNominal("")).toBe("");
    expect(formatNominal(null)).toBe("");
  });
});

describe("safeEvaluateMathExpression", () => {
  it("evaluates arithmetic expressions including Indonesian separators and parentheses", () => {
    expect(safeEvaluateMathExpression("1.500.000 * 2")).toBe(3000000);
    expect(safeEvaluateMathExpression("(2000000 + 500000) * 2")).toBe(5000000);
    expect(safeEvaluateMathExpression("5000000 - 1500000")).toBe(3500000);
    expect(safeEvaluateMathExpression("3000000 ÷ 2")).toBe(1500000);
    expect(safeEvaluateMathExpression("1000000 × 3")).toBe(3000000);
  });

  it("returns null for invalid, negative, or division-by-zero expressions", () => {
    expect(safeEvaluateMathExpression("")).toBeNull();
    expect(safeEvaluateMathExpression("abc")).toBeNull();
    expect(safeEvaluateMathExpression("100 / 0")).toBeNull();
    expect(safeEvaluateMathExpression("100 - 500")).toBeNull();
  });
});

describe("NominalInput", () => {
  it("displays formatted nominal value and emits parsed numbers on change", () => {
    const onValueChange = vi.fn();
    render(
      <NominalInput
        aria-label="Total Harga"
        value={1500000}
        onValueChange={onValueChange}
      />
    );

    const input = screen.getByLabelText("Total Harga");
    expect((input as HTMLInputElement).value).toBe("1.500.000");

    fireEvent.change(input, { target: { value: "2500000" } });
    expect(onValueChange).toHaveBeenCalledWith(2500000);

    fireEvent.change(input, { target: { value: "" } });
    expect(onValueChange).toHaveBeenCalledWith(null);
  });
});
