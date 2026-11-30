import { fireEvent, render, screen } from "@testing-library/react";
import { beforeAll, describe, expect, it, vi } from "vitest";
import { TimePicker } from "@/components/ui/time-picker";
import {
  getMinuteOptions,
  parseManualTimeInput,
  parseTimeValue,
} from "@/components/ui/time-picker.utils";

beforeAll(() => {
  if (typeof globalThis.ResizeObserver === "undefined") {
    globalThis.ResizeObserver = class ResizeObserver {
      observe(): void {
        /* noop for jsdom */
      }
      unobserve(): void {
        /* noop for jsdom */
      }
      disconnect(): void {
        /* noop for jsdom */
      }
    };
  }
});

describe("time picker utilities", () => {
  it("parses valid HH:mm and HH:mm:ss strings", () => {
    expect(parseTimeValue("08:30")).toEqual({ hour: "08", minute: "30" });
    expect(parseTimeValue("23:59:00")).toEqual({ hour: "23", minute: "59" });
    expect(parseTimeValue("24:00")).toBeNull();
    expect(parseTimeValue("")).toBeNull();
  });

  it("parses manual time formats cleanly", () => {
    expect(parseManualTimeInput("8:5")).toBe("08:05");
    expect(parseManualTimeInput("14.30")).toBe("14:30");
    expect(parseManualTimeInput("0730")).toBe("07:30");
    expect(parseManualTimeInput("915")).toBe("09:15");
    expect(parseManualTimeInput("25:00")).toBeNull();
    expect(parseManualTimeInput("12:60")).toBeNull();
    expect(parseManualTimeInput("abc")).toBeNull();
  });

  it("includes custom selected minute outside step interval", () => {
    const minutes = getMinuteOptions(15, "17");
    expect(minutes).toEqual(["00", "15", "17", "30", "45"]);
  });
});

describe("TimePicker component", () => {
  it("renders placeholder when empty and formatted value when provided", () => {
    const { rerender } = render(
      <TimePicker value="" placeholder="Pilih jam..." />
    );
    expect(screen.getByText("Pilih jam...")).toBeInTheDocument();

    rerender(<TimePicker value="09:45" suffix="WIB" />);
    expect(screen.getByText("09:45 WIB")).toBeInTheDocument();
  });

  it("clears time when clear button is clicked", () => {
    const handleChange = vi.fn();
    render(<TimePicker value="08:00" onChange={handleChange} clearable />);

    fireEvent.click(screen.getByRole("button", { name: "Hapus jam" }));
    expect(handleChange).toHaveBeenCalledWith("");
  });

  it("updates time by clicking hour and minute options in popover", () => {
    const handleChange = vi.fn();
    render(<TimePicker value="08:00" onChange={handleChange} minuteStep={15} />);

    fireEvent.click(screen.getByRole("button", { name: "08:00" }));
    fireEvent.click(screen.getByRole("button", { name: "14" }));
    expect(handleChange).toHaveBeenCalledWith("14:00");

    fireEvent.click(screen.getByRole("button", { name: "45" }));
    expect(handleChange).toHaveBeenCalledWith("08:45");
  });

  it("applies manual time entry when pressing Enter", () => {
    const handleChange = vi.fn();
    render(<TimePicker value="" onChange={handleChange} />);

    fireEvent.click(screen.getByRole("button", { name: "Pilih jam..." }));
    const manualInput = screen.getByLabelText("Input jam manual");
    fireEvent.change(manualInput, { target: { value: "14.30" } });
    fireEvent.keyDown(manualInput, { key: "Enter" });

    expect(handleChange).toHaveBeenCalledWith("14:30");
  });
});
