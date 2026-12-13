import React from "react";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { ThemeProvider, createTheme } from "@mui/material";
import { bn } from "date-fns/locale";
import {
  XubsDatePicker,
  clampDate,
  createDefaultPresets,
  formatDateRangeValue,
  type DateRangeValue,
  type XubsDatePickerProps,
} from "../src";

const theme = createTheme();

function renderPicker(props: XubsDatePickerProps = {}) {
  const onChange = vi.fn();
  const utils = render(
    <ThemeProvider theme={theme}>
      <XubsDatePicker title="Select date range" onChange={onChange} {...props} />
    </ThemeProvider>,
  );
  const input = screen.getByPlaceholderText(
    props.placeholder ?? props.title ?? "Select date range",
  ) as HTMLInputElement;
  return { ...utils, onChange, input };
}

function open(input: HTMLElement) {
  fireEvent.click(input);
}

function clickDay(day: number) {
  const cells = Array.from(
    document.querySelectorAll<HTMLElement>(".rdrDay:not(.rdrDayPassive)"),
  );
  const cell = cells.find(
    (c) => c.querySelector(".rdrDayNumber span")?.textContent === String(day),
  );
  if (!cell) throw new Error(`day ${day} not found`);
  // react-date-range selects on mouse down/up (drag selection).
  fireEvent.mouseDown(cell);
  fireEvent.mouseUp(cell);
}

const jan = (day: number) => new Date(2026, 0, day);

describe("display + trigger", () => {
  it("shows range value with default format", () => {
    const { input } = renderPicker({ value: [jan(5), jan(9)] });
    expect(input.value).toBe("05 Jan 2026 - 09 Jan 2026");
  });

  it("honours dateFormat", () => {
    const { input } = renderPicker({
      value: [jan(5), jan(9)],
      dateFormat: "yyyy-MM-dd",
    });
    expect(input.value).toBe("2026-01-05 - 2026-01-09");
  });

  it("shows single and month-year values", () => {
    const single = renderPicker({ mode: "single", value: [jan(5), jan(5)] });
    expect(single.input.value).toBe("05 Jan 2026");
    single.unmount();
    const month = renderPicker({
      mode: "month-year",
      value: [jan(1), jan(31)],
    });
    expect(month.input.value).toBe("January 2026");
  });

  it("accepts the legacy `type` prop", () => {
    const { input } = renderPicker({ type: "single", value: [jan(5), jan(5)] });
    expect(input.value).toBe("05 Jan 2026");
  });

  it("exposes aria-haspopup/expanded and opens on click", () => {
    const { input } = renderPicker({ value: [jan(5), jan(9)] });
    expect(input).toHaveAttribute("aria-haspopup", "dialog");
    expect(input).toHaveAttribute("aria-expanded", "false");
    open(input);
    expect(input).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Apply" })).toBeInTheDocument();
  });

  it("opens with keyboard (Enter)", () => {
    const { input } = renderPicker({ value: [null, null] });
    fireEvent.keyDown(input, { key: "Enter" });
    expect(screen.getByRole("dialog")).toBeInTheDocument();
  });

  it("Escape closes without applying", async () => {
    const { input, onChange } = renderPicker({ value: [jan(5), jan(9)] });
    open(input);
    fireEvent.click(screen.getByText("Today"));
    fireEvent.keyDown(screen.getByRole("dialog"), { key: "Escape", code: "Escape" });
    await waitFor(() =>
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument(),
    );
    expect(onChange).not.toHaveBeenCalled();
    expect(input.value).toBe("05 Jan 2026 - 09 Jan 2026");
  });

  it("disabled picker does not open", () => {
    const { input } = renderPicker({ value: [null, null], disabled: true });
    expect(input).toBeDisabled();
    open(input);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("applies className to the root", () => {
    const { container } = renderPicker({
      value: [null, null],
      className: "my-picker",
    });
    expect(container.querySelector(".my-picker")).toBeTruthy();
  });
});

describe("range mode", () => {
  it("renders the original presets", () => {
    const { input } = renderPicker({ value: [null, null] });
    open(input);
    for (const label of [
      "Today",
      "Yesterday",
      "This Week",
      "Last Week",
      "This Month",
      "Last Month",
    ]) {
      expect(screen.getByText(label)).toBeInTheDocument();
    }
  });

  it("preset + Apply commits the preset range", () => {
    const { input, onChange } = renderPicker({ value: [null, null] });
    open(input);
    fireEvent.click(screen.getByText("Today"));
    fireEvent.click(screen.getByRole("button", { name: "Apply" }));
    expect(onChange).toHaveBeenCalledTimes(1);
    const [start, end] = onChange.mock.calls[0][0] as DateRangeValue;
    expect(start?.toDateString()).toBe(new Date().toDateString());
    expect(end?.toDateString()).toBe(new Date().toDateString());
  });

  it("clicking two days + Apply commits that range", () => {
    const { input, onChange } = renderPicker({ value: [jan(10), jan(12)] });
    open(input);
    clickDay(15);
    clickDay(20);
    fireEvent.click(screen.getByRole("button", { name: "Apply" }));
    const [start, end] = onChange.mock.calls[0][0] as DateRangeValue;
    expect(start?.getDate()).toBe(15);
    expect(end?.getDate()).toBe(20);
  });

  it("Cancel discards the pending selection", () => {
    const { input, onChange } = renderPicker({
      value: [jan(5), jan(9)],
      showCancel: true,
    });
    open(input);
    fireEvent.click(screen.getByText("Today"));
    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
    expect(onChange).not.toHaveBeenCalled();
    expect(input.value).toBe("05 Jan 2026 - 09 Jan 2026");
  });

  it("Reset + Apply clears the value", () => {
    const { input, onChange } = renderPicker({ value: [jan(5), jan(9)] });
    open(input);
    fireEvent.click(screen.getByRole("button", { name: "Reset" }));
    fireEvent.click(screen.getByRole("button", { name: "Apply" }));
    expect(onChange).toHaveBeenCalledWith([null, null]);
  });

  it("presets={false} hides the sidebar", () => {
    const { input } = renderPicker({ value: [null, null], presets: false });
    open(input);
    expect(screen.queryByText("Today")).not.toBeInTheDocument();
  });

  it("month jump navigates without changing the selection", () => {
    const { input, onChange } = renderPicker({ value: [jan(10), jan(12)] });
    open(input);
    fireEvent.click(screen.getByRole("button", { name: /Select month/ }));
    fireEvent.click(screen.getByRole("menuitem", { name: "February" }));
    fireEvent.click(screen.getByRole("button", { name: "Apply" }));
    const [start, end] = onChange.mock.calls[0][0] as DateRangeValue;
    expect(start?.toDateString()).toBe(jan(10).toDateString());
    expect(end?.toDateString()).toBe(jan(12).toDateString());
  });
});

describe("single mode", () => {
  it("clicking a day + Apply commits [day, day], no presets", () => {
    const { input, onChange } = renderPicker({
      mode: "single",
      value: [jan(10), jan(10)],
    });
    open(input);
    expect(screen.queryByText("Today")).not.toBeInTheDocument();
    clickDay(18);
    fireEvent.click(screen.getByRole("button", { name: "Apply" }));
    const [start, end] = onChange.mock.calls[0][0] as DateRangeValue;
    expect(start?.getDate()).toBe(18);
    expect(end?.getDate()).toBe(18);
  });
});

describe("month-year mode", () => {
  it("picking a month + Apply commits the whole month", () => {
    const { input, onChange } = renderPicker({
      mode: "month-year",
      value: [jan(1), jan(31)],
    });
    open(input);
    expect(screen.getByText("Select Month and Year")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "March" }));
    fireEvent.click(screen.getByRole("button", { name: "Apply" }));
    const [start, end] = onChange.mock.calls[0][0] as DateRangeValue;
    expect(start?.toDateString()).toBe(new Date(2026, 2, 1).toDateString());
    expect(end?.toDateString()).toBe(new Date(2026, 2, 31).toDateString());
  });

  it("picking a year keeps the selected month", () => {
    const { input, onChange } = renderPicker({
      mode: "month-year",
      value: [new Date(2026, 2, 1), new Date(2026, 2, 31)],
    });
    open(input);
    fireEvent.click(screen.getByRole("button", { name: "2024" }));
    fireEvent.click(screen.getByRole("button", { name: "Apply" }));
    const [start, end] = onChange.mock.calls[0][0] as DateRangeValue;
    expect(start?.toDateString()).toBe(new Date(2024, 2, 1).toDateString());
    expect(end?.toDateString()).toBe(new Date(2024, 2, 31).toDateString());
  });
});

describe("min/max", () => {
  it("disables days before minDate", () => {
    const { input } = renderPicker({
      value: [jan(10), jan(12)],
      minDate: jan(10),
    });
    open(input);
    const cells = Array.from(
      document.querySelectorAll<HTMLElement>(".rdrDay:not(.rdrDayPassive)"),
    );
    const day5 = cells.find(
      (c) => c.querySelector(".rdrDayNumber span")?.textContent === "5",
    );
    const day15 = cells.find(
      (c) => c.querySelector(".rdrDayNumber span")?.textContent === "15",
    );
    expect(day5?.className).toContain("rdrDayDisabled");
    expect(day15?.className).not.toContain("rdrDayDisabled");
  });

  it("clamps a custom preset to maxDate", () => {
    const { input, onChange } = renderPicker({
      value: [null, null],
      maxDate: jan(15),
      presets: [
        {
          label: "Full January",
          range: () => ({ startDate: jan(1), endDate: jan(31) }),
        },
      ],
    });
    open(input);
    fireEvent.click(screen.getByText("Full January"));
    fireEvent.click(screen.getByRole("button", { name: "Apply" }));
    const [start, end] = onChange.mock.calls[0][0] as DateRangeValue;
    expect(start?.getDate()).toBe(1);
    expect(end?.getDate()).toBe(15);
  });
});

describe("locale + uncontrolled", () => {
  it("localizes the input with a date-fns locale", () => {
    const { input } = renderPicker({
      mode: "single",
      value: [jan(5), jan(5)],
      locale: bn,
    });
    expect(input.value).not.toBe("05 Jan 2026");
    expect(input.value.length).toBeGreaterThan(0);
  });

  it("uncontrolled mode updates its own display on Apply", () => {
    const onChange = vi.fn();
    render(
      <ThemeProvider theme={theme}>
        <XubsDatePicker title="When" defaultValue={[jan(10), jan(12)]} onChange={onChange} />
      </ThemeProvider>,
    );
    const input = screen.getByPlaceholderText("When") as HTMLInputElement;
    expect(input.value).toBe("10 Jan 2026 - 12 Jan 2026");
    open(input);
    fireEvent.click(screen.getByText("Today"));
    fireEvent.click(screen.getByRole("button", { name: "Apply" }));
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(input.value).not.toBe("10 Jan 2026 - 12 Jan 2026");
  });
});

describe("utilities + presets", () => {
  it("formatDateRangeValue covers modes and empty", () => {
    expect(formatDateRangeValue([null, null])).toBe("");
    expect(formatDateRangeValue([jan(5), null])).toBe("");
    expect(formatDateRangeValue([jan(5), jan(9)])).toBe(
      "05 Jan 2026 - 09 Jan 2026",
    );
    expect(formatDateRangeValue([jan(5), jan(5)], { mode: "single" })).toBe(
      "05 Jan 2026",
    );
  });

  it("clampDate bounds both sides", () => {
    expect(clampDate(jan(1), jan(10)).getDate()).toBe(10);
    expect(clampDate(jan(31), undefined, jan(15)).getDate()).toBe(15);
    expect(clampDate(jan(12), jan(10), jan(15)).getDate()).toBe(12);
  });

  it("createDefaultPresets returns the original six, computed fresh", () => {
    const presets = createDefaultPresets(new Date(2026, 0, 15));
    expect(presets.map((p) => p.label)).toEqual([
      "Today",
      "Yesterday",
      "This Week",
      "Last Week",
      "This Month",
      "Last Month",
    ]);
    const thisMonth = presets[4].range();
    expect(thisMonth.startDate.getDate()).toBe(1);
    expect(thisMonth.endDate.getDate()).toBe(31);
    expect(
      presets[4].isSelected?.({
        startDate: thisMonth.startDate,
        endDate: thisMonth.endDate,
      }),
    ).toBe(true);
  });
});
