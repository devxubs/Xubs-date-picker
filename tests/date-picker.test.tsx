import React from "react";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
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

describe("visual QA regressions", () => {
  const nonPassiveDays = () =>
    document.querySelectorAll(".rdrDay:not(.rdrDayPassive)");

  it("empty range renders no in-range/edge days, then selection works", () => {
    const { input, onChange } = renderPicker({ value: [null, null] });
    open(input);
    expect(document.querySelectorAll(".rdrInRange")).toHaveLength(0);
    expect(document.querySelectorAll(".rdrStartEdge")).toHaveLength(0);
    expect(document.querySelectorAll(".rdrEndEdge")).toHaveLength(0);
    // Apply on empty still commits [null, null].
    fireEvent.click(screen.getByRole("button", { name: "Apply" }));
    expect(onChange).toHaveBeenCalledWith([null, null]);
  });

  it("empty calendar does not jump to the sentinel on re-render / arrow nav", () => {
    const now = new Date();
    const min = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const max = new Date(now.getFullYear(), now.getMonth() + 2, 0);
    const { input, rerender, onChange } = renderPicker({
      value: [null, null],
      minDate: min,
      maxDate: max,
    });
    open(input);
    rerender(
      <ThemeProvider theme={theme}>
        <XubsDatePicker
          title="Select date range"
          value={[null, null]}
          minDate={min}
          maxDate={max}
          onChange={onChange}
        />
      </ThemeProvider>,
    );
    // Still showing the current month/year, not the 1900 sentinel.
    expect(document.querySelector(".rdrMonthAndYearPickers")?.textContent).toContain(
      String(now.getFullYear()),
    );
    fireEvent.click(screen.getByRole("button", { name: "Next month" }));
    const nextMonth = new Date(now.getFullYear(), now.getMonth() + 1, 1);
    expect(nonPassiveDays()).toHaveLength(
      new Date(nextMonth.getFullYear(), nextMonth.getMonth() + 1, 0).getDate(),
    );
    // Some days enabled (not the all-disabled sentinel month).
    expect(
      document.querySelectorAll(".rdrDayDisabled:not(.rdrDayPassive)").length,
    ).toBeLessThan(nonPassiveDays().length);
  });

  it("picking two days from empty commits, reopening highlights the range", () => {
    const { input, onChange, rerender } = renderPicker({
      value: [null, null],
    });
    open(input);
    clickDay(10);
    clickDay(15);
    fireEvent.click(screen.getByRole("button", { name: "Apply" }));
    const [start, end] = onChange.mock.calls[0][0] as DateRangeValue;
    expect(start?.getDate()).toBe(10);
    expect(end?.getDate()).toBe(15);
    rerender(
      <ThemeProvider theme={theme}>
        <XubsDatePicker
          title="Select date range"
          value={[start, end]}
          onChange={onChange}
        />
      </ThemeProvider>,
    );
    open(input);
    expect(
      document.querySelectorAll(".rdrInRange").length,
    ).toBeGreaterThan(0);
    expect(document.querySelectorAll(".rdrStartEdge")).toHaveLength(1);
    expect(document.querySelectorAll(".rdrEndEdge")).toHaveLength(1);
  });

  it("Reset clears the highlight and shows the current month", () => {
    const { input } = renderPicker({ value: [jan(10), jan(15)] });
    open(input);
    expect(document.querySelectorAll(".rdrInRange").length).toBeGreaterThan(0);
    fireEvent.click(screen.getByRole("button", { name: "Reset" }));
    expect(document.querySelectorAll(".rdrInRange")).toHaveLength(0);
    expect(document.querySelectorAll(".rdrStartEdge")).toHaveLength(0);
    const now = new Date();
    const daysThisMonth = new Date(
      now.getFullYear(),
      now.getMonth() + 1,
      0,
    ).getDate();
    expect(nonPassiveDays()).toHaveLength(daysThisMonth);
  });

  it("month jump actually moves the rendered calendar", () => {
    const { input } = renderPicker({ value: [jan(10), jan(12)] });
    open(input);
    expect(nonPassiveDays()).toHaveLength(31); // January
    fireEvent.click(screen.getByRole("button", { name: /Select month/ }));
    fireEvent.click(screen.getByRole("menuitem", { name: "February" }));
    expect(nonPassiveDays()).toHaveLength(28); // February 2026
    expect(
      screen.getByRole("button", { name: /Select month: February/ }),
    ).toBeInTheDocument();
  });

  it("year jump actually moves the rendered calendar", () => {
    const { input } = renderPicker({
      value: [new Date(2026, 1, 10), new Date(2026, 1, 12)],
    });
    open(input);
    expect(nonPassiveDays()).toHaveLength(28); // February 2026
    fireEvent.click(screen.getByRole("button", { name: /Select year/ }));
    fireEvent.click(screen.getByRole("menuitem", { name: "2024" }));
    expect(nonPassiveDays()).toHaveLength(29); // February 2024 (leap year)
  });

  it("month-year empty state highlights nothing until picked", () => {
    const { input } = renderPicker({ mode: "month-year", value: [null, null] });
    open(input);
    const pressed = screen
      .getAllByRole("button")
      .filter((b) => b.getAttribute("aria-pressed") === "true");
    expect(pressed).toHaveLength(0);
    fireEvent.click(screen.getByRole("button", { name: "March" }));
    expect(screen.getByRole("button", { name: "March" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
  });

  it("exactly one day cell is in the tab order; arrows move focus", async () => {
    const { input } = renderPicker({ value: [jan(10), jan(12)] });
    open(input);
    // Roving tabindex is applied via MutationObserver once the Popover
    // mounts its children.
    await waitFor(() => {
      const tabbable = Array.from(nonPassiveDays()).filter(
        (c) => (c as HTMLElement).tabIndex >= 0,
      );
      expect(tabbable).toHaveLength(1);
    });
    const tabbable = Array.from(nonPassiveDays()).filter(
      (c) => (c as HTMLElement).tabIndex >= 0,
    );
    const roving = tabbable[0] as HTMLElement;
    expect(roving.getAttribute("aria-label")).toContain("10 January 2026");
    act(() => roving.focus());
    act(() => fireEvent.keyDown(roving, { key: "ArrowRight" }));
    expect(document.activeElement?.getAttribute("aria-label")).toContain(
      "11 January 2026",
    );
    act(() =>
      fireEvent.keyDown(document.activeElement!, { key: "ArrowDown" }),
    );
    expect(document.activeElement?.getAttribute("aria-label")).toContain(
      "18 January 2026",
    );
    const stillTabbable = Array.from(nonPassiveDays()).filter(
      (c) => (c as HTMLElement).tabIndex >= 0,
    );
    expect(stillTabbable).toHaveLength(1);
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
