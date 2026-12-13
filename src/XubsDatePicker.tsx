import React from "react";
import {
  Box,
  Button,
  InputAdornment,
  Menu,
  MenuItem,
  Popover,
  Stack,
  TextField,
  Typography,
  alpha,
  useMediaQuery,
  useTheme,
  type SxProps,
  type Theme,
} from "@mui/material";
import {
  DateRange,
  DefinedRange,
  type Range,
  type RangeKeyDict,
  type StaticRange,
} from "react-date-range";
import {
  addDays,
  endOfMonth,
  format,
  startOfMonth,
  startOfWeek,
  type Locale,
} from "date-fns";

import { createDefaultPresets, type DateRangePreset } from "./presets";
import {
  clampDate,
  formatDateRangeValue,
  type DatePickerMode,
  type DateRangeValue,
} from "./utils";

/**
 * Original DevX POS popover artwork (CustomPopover): teal radial glow
 * top-right and orange radial glow bottom-left over the translucent
 * blurred base. Copied exactly from the original component.
 */
const POPOVER_BACKGROUND_IMAGE = [
  'url("data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTIwIiBoZWlnaHQ9IjEyMCIgdmlld0JveD0iMCAwIDEyMCAxMjAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxyZWN0IHdpZHRoPSIxMjAiIGhlaWdodD0iMTIwIiBmaWxsPSJ1cmwoI3BhaW50MF9yYWRpYWxfNDQ2NF81NTMzOCkiIGZpbGwtb3BhY2l0eT0iMC4xIi8+CjxkZWZzPgo8cmFkaWFsR3JhZGllbnQgaWQ9InBhaW50MF9yYWRpYWxfNDQ2NF81NTMzOCIgY3g9IjAiIGN5PSIwIiByPSIxIiBncmFkaWVudFVuaXRzPSJ1c2VyU3BhY2VPblVzZSIgZ3JhZGllbnRUcmFuc2Zvcm09InRyYW5zbGF0ZSgxMjAgMS44MTgxMmUtMDUpIHJvdGF0ZSgtNDUpIHNjYWxlKDEyMy4yNSkiPgo8c3RvcCBzdG9wLWNvbG9yPSIjMDBCOEQ5Ii8+CjxzdG9wIG9mZnNldD0iMSIgc3RvcC1jb2xvcj0iIzAwQjhEOSIgc3RvcC1vcGFjaXR5PSIwIi8+CjwvcmFkaWFsR3JhZGllbnQ+CjwvZGVmcz4KPC9zdmc+")',
  'url("data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTIwIiBoZWlnaHQ9IjEyMCIgdmlld0JveD0iMCAwIDEyMCAxMjAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxyZWN0IHdpZHRoPSIxMjAiIGhlaWdodD0iMTIwIiBmaWxsPSJ1cmwoI3BhaW50MF9yYWRpYWxfNDQ2NF81NTMzNykiIGZpbGwtb3BhY2l0eT0iMC4xIi8+CjxkZWZzPgo8cmFkaWFsR3JhZGllbnQgaWQ9InBhaW50MF9yYWRpYWxfNDQ2NF81NTMzNyIgY3g9IjAiIGN5PSIwIiByPSIxIiBncmFkaWVudFVuaXRzPSJ1c2VyU3BhY2VPblVzZSIgZ3JhZGllbnRUcmFuc2Zvcm09InRyYW5zbGF0ZSgwIDEyMCkgcm90YXRlKDEzNSkgc2NhbGUoMTIzLjI1KSI+CjxzdG9wIHN0b3AtY29sb3I9IiNGRjU2MzAiLz4KPHN0b3Agb2Zmc2V0PSIxIiBzdG9wLWNvbG9yPSIjRkY1NjMwIiBzdG9wLW9wYWNpdHk9IjAiLz4KPC9yYWRpYWxHcmFkaWVudD4KPC9kZWZzPgo8L3N2Zz4=")',
].join(", ");

export interface DatePickerLabels {
  apply?: string;
  reset?: string;
  cancel?: string;
  selectMonthYear?: string;
  selectMonth?: string;
  selectYear?: string;
}

export interface XubsDatePickerProps {
  /** Controlled value `[start, end]`. Omit for uncontrolled use with `defaultValue`. */
  value?: DateRangeValue;
  /** Initial value when uncontrolled. */
  defaultValue?: DateRangeValue;
  /** Called on Apply with the committed `[start, end]` (both `null` after Reset + Apply). */
  onChange?: (value: DateRangeValue) => void;
  /** `"single"`, `"range"` (default) or `"month-year"`. */
  mode?: DatePickerMode;
  /** @deprecated Original DevX POS prop name; use `mode`. `mode` wins if both are set. */
  type?: DatePickerMode;
  size?: "small" | "medium";
  /** Placeholder text (original prop name). Default `"Select"`. */
  title?: string;
  /** Placeholder text; overrides `title` when set. */
  placeholder?: string;
  /** Optional MUI TextField label. */
  label?: string;
  helperText?: React.ReactNode;
  error?: boolean;
  fullWidth?: boolean;
  disabled?: boolean;
  className?: string;
  style?: React.CSSProperties;
  sx?: SxProps<Theme>;
  id?: string;
  name?: string;
  "aria-label"?: string;
  /**
   * Show a Cancel button in the footer (closes without applying).
   * Off by default, matching the original component. Escape and
   * backdrop clicks always discard the pending selection.
   */
  showCancel?: boolean;
  /** Earliest selectable date (inclusive). Presets/month selections are clamped to it. */
  minDate?: Date;
  /** Latest selectable date (inclusive). Presets/month selections are clamped to it. */
  maxDate?: Date;
  /** date-fns format for the input in single/range modes. Default `"dd MMM yyyy"`. */
  dateFormat?: string;
  /** date-fns format for the input in month-year mode. Default `"MMMM yyyy"`. */
  monthYearFormat?: string;
  /**
   * date-fns `Locale` object (e.g. `import { bn } from "date-fns/locale"`).
   * Localizes the calendar, month names and input formatting.
   * Preset labels and footer buttons stay English unless you pass
   * custom `presets` / `labels`.
   */
  locale?: Locale;
  /** First day of the week: 0 = Sunday … 6 = Saturday. */
  weekStartsOn?: 0 | 1 | 2 | 3 | 4 | 5 | 6;
  /**
   * Preset sidebar (range mode only). `true`/omitted = original presets,
   * `false` = no sidebar, or pass your own `DateRangePreset[]`.
   */
  presets?: boolean | DateRangePreset[];
  /** Show the "days up to today / days starting today" inputs under the presets. Default `true`. */
  showInputRanges?: boolean;
  /** Footer / heading text overrides, e.g. for localization. */
  labels?: DatePickerLabels;
  onOpen?: () => void;
  onClose?: () => void;
}

function CalendarIcon() {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      focusable="false"
      style={{ color: "inherit" }}
    >
      <path
        d="M7 2v3M17 2v3M3.5 9.5h17M5 4h14a2 2 0 0 1 2 2v13a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <circle cx="8" cy="14" r="1.3" fill="currentColor" />
      <circle cx="12" cy="14" r="1.3" fill="currentColor" />
      <circle cx="16" cy="14" r="1.3" fill="currentColor" />
    </svg>
  );
}

const EMPTY: DateRangeValue = [null, null];

/**
 * react-date-range treats an undefined start/end as an open interval, so an
 * empty selection would render every day as in-range. Passing a sentinel
 * range far outside any navigable month renders no selection at all, while
 * still giving the library a range object to start a selection from (an
 * empty `ranges` array would make day clicks no-ops). The sentinel is only
 * ever passed to the calendar for display; pending/committed state stays
 * genuinely empty, and the calendar is remounted (see `calendarKey`) whenever
 * the shown month must move, so the sentinel never becomes the focused date.
 */
const EMPTY_SENTINEL = new Date(1900, 0, 1);

function toRange(value: DateRangeValue): Range[] {
  return [
    {
      startDate: value[0] ?? undefined,
      endDate: value[1] ?? undefined,
      key: "selection",
    },
  ];
}

function toDisplayRange(value: Range[]): Range[] {
  if (value[0]?.startDate || value[0]?.endDate) return value;
  return [
    { startDate: EMPTY_SENTINEL, endDate: EMPTY_SENTINEL, key: "selection" },
  ];
}

export function XubsDatePicker(props: XubsDatePickerProps) {
  const {
    value,
    defaultValue,
    onChange,
    size,
    title,
    placeholder,
    label,
    helperText,
    error,
    fullWidth = true,
    disabled = false,
    className,
    style,
    sx,
    id,
    name,
    showCancel = false,
    minDate,
    maxDate,
    dateFormat = "dd MMM yyyy",
    monthYearFormat = "MMMM yyyy",
    locale,
    weekStartsOn,
    presets = true,
    showInputRanges = true,
    labels,
    onOpen,
    onClose,
  } = props;
  const mode: DatePickerMode = props.mode ?? props.type ?? "range";
  const ariaLabel = props["aria-label"];

  const theme = useTheme();
  const isSmallScreen = useMediaQuery(theme.breakpoints.down("sm"));
  const reactId = React.useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const popoverId = `xubs-date-picker-${reactId}`;

  const isControlled = value !== undefined;
  const [uncontrolledValue, setUncontrolledValue] =
    React.useState<DateRangeValue>(defaultValue ?? EMPTY);
  const committed = isControlled ? value : uncontrolledValue;

  const [pending, setPending] = React.useState<Range[]>(() => toRange(committed));
  const [anchorEl, setAnchorEl] = React.useState<HTMLElement | null>(null);
  const [monthAnchor, setMonthAnchor] = React.useState<HTMLElement | null>(null);
  const [yearAnchor, setYearAnchor] = React.useState<HTMLElement | null>(null);
  const [currentMonth, setCurrentMonth] = React.useState<Date>(
    () => committed[0] ?? new Date(),
  );
  /**
   * react-date-range only reads `shownDate` on mount; changing it later does
   * not move the calendar. Bumping this key remounts the calendar with the
   * new `shownDate` for month/year jumps and Reset. Ordinary selection and
   * prev/next-arrow navigation do not remount, so drag/focus state survives.
   */
  const [calendarKey, setCalendarKey] = React.useState(0);
  const open = Boolean(anchorEl);

  /**
   * Roving tabindex for day cells: react-date-range renders every day as a
   * tabbable button (31+ tab stops). Keep exactly one day in the tab order
   * (focused day, else selection start, else today, else first enabled day)
   * and let arrow keys move within the grid (see handleCalendarKeyDown).
   * Also give each day a full-date aria-label instead of a bare number.
   * The MUI Popover mounts its children after this effect first runs, so a
   * MutationObserver (childList only; our own attribute writes don't retrigger
   * it) reapplies this when day cells appear or are replaced. React does not
   * reset tabIndex/aria-label it did not set itself.
   */
  React.useEffect(() => {
    if (!open) return;
    const apply = () => {
      const root = document.getElementById(popoverId);
      if (!root) return;
      const cells = Array.from(root.querySelectorAll<HTMLElement>(".rdrDay"));
      if (cells.length === 0) return;
      const firstCellDate = startOfWeek(startOfMonth(currentMonth), {
        locale,
        ...(weekStartsOn !== undefined ? { weekStartsOn } : {}),
      });
      cells.forEach((cell, i) => {
        const date = addDays(firstCellDate, i);
        const label = cell.querySelector(".rdrDayNumber span")?.textContent;
        if (label === String(date.getDate())) {
          const selected = cell.querySelector(
            ".rdrStartEdge, .rdrEndEdge, .rdrInRange",
          );
          cell.setAttribute(
            "aria-label",
            format(date, "d MMMM yyyy", { locale }) +
              (selected ? ", selected" : ""),
          );
        }
      });
      const enabled = cells.filter(
        (c) =>
          !c.classList.contains("rdrDayPassive") &&
          !c.classList.contains("rdrDayDisabled"),
      );
      if (enabled.length === 0) return;
      const focused = enabled.find((c) => c === document.activeElement);
      const roving =
        focused ??
        enabled.find((c) => c.querySelector(".rdrStartEdge")) ??
        enabled.find((c) => c.classList.contains("rdrDayToday")) ??
        enabled[0];
      cells.forEach((c) => {
        c.tabIndex = c === roving ? 0 : -1;
      });
    };
    apply();
    if (typeof MutationObserver === "undefined") return;
    const observer = new MutationObserver(apply);
    observer.observe(document.body, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, [open, currentMonth, pending, locale, weekStartsOn, popoverId]);

  const handleCalendarKeyDown = (e: React.KeyboardEvent) => {
    const target = (e.target as HTMLElement).closest<HTMLElement>(".rdrDay");
    const root = document.getElementById(popoverId);
    if (!target || !root) return;
    if (e.key === " ") {
      // DayCell selects on keydown/keyup; just stop page scroll.
      e.preventDefault();
      return;
    }
    const steps: Record<string, number> = {
      ArrowLeft: -1,
      ArrowRight: 1,
      ArrowUp: -7,
      ArrowDown: 7,
    };
    const step = steps[e.key];
    if (step === undefined && e.key !== "Home" && e.key !== "End") return;
    e.preventDefault();
    const enabled = Array.from(
      root.querySelectorAll<HTMLElement>(
        ".rdrDay:not(.rdrDayPassive):not(.rdrDayDisabled)",
      ),
    );
    const index = enabled.indexOf(target);
    if (index === -1) return;
    let nextIndex: number;
    if (e.key === "Home") nextIndex = 0;
    else if (e.key === "End") nextIndex = enabled.length - 1;
    else {
      // Step in calendar days, skipping disabled days.
      const all = Array.from(
        root.querySelectorAll<HTMLElement>(
          ".rdrDay:not(.rdrDayPassive)",
        ),
      );
      let i = all.indexOf(target) + step;
      while (
        i >= 0 &&
        i < all.length &&
        all[i].classList.contains("rdrDayDisabled")
      ) {
        i += step > 0 ? 1 : -1;
      }
      if (i < 0 || i >= all.length) return;
      nextIndex = enabled.indexOf(all[i]);
      if (nextIndex === -1) return;
    }
    const next = enabled[nextIndex];
    enabled.forEach((c) => {
      c.tabIndex = c === next ? 0 : -1;
    });
    next.focus();
  };

  const months = React.useMemo(
    () =>
      Array.from({ length: 12 }, (_, i) =>
        format(new Date(2020, i, 1), "LLLL", { locale }),
      ),
    [locale],
  );

  const years = React.useMemo(() => {
    const currentYear = new Date().getFullYear();
    const from = minDate ? minDate.getFullYear() : currentYear - 14;
    const to = maxDate ? maxDate.getFullYear() : currentYear;
    const list: number[] = [];
    for (let y = from; y <= to; y += 1) list.push(y);
    const selectedYear = (pending[0]?.startDate ?? currentMonth).getFullYear();
    if (!list.includes(selectedYear)) {
      list.push(selectedYear);
      list.sort((a, b) => a - b);
    }
    return list;
  }, [minDate, maxDate, pending, currentMonth]);

  const staticRanges = React.useMemo<StaticRange[] | undefined>(() => {
    if (presets === false) return undefined;
    const list = presets === true ? createDefaultPresets() : presets;
    return list.map((p) => ({
      label: p.label,
      range: () => p.range(),
      isSelected: (range: Range) => {
        if (p.isSelected) return p.isSelected(range);
        if (!range.startDate || !range.endDate) return false;
        const defined = p.range();
        return (
          range.startDate.toDateString() === defined.startDate.toDateString() &&
          range.endDate.toDateString() === defined.endDate.toDateString()
        );
      },
    }));
  }, [presets]);

  // Memoized: react-date-range refocuses on every `ranges` identity change,
  // and the empty sentinel must never become its focused date on a mere
  // parent re-render.
  const displayRanges = React.useMemo(() => toDisplayRange(pending), [pending]);

  const displayValue = formatDateRangeValue(committed, {
    mode,
    dateFormat,
    monthYearFormat,
    locale,
  });

  const clampRange = React.useCallback(
    (start?: Date, end?: Date): Range => ({
      startDate: start ? clampDate(start, minDate, maxDate) : undefined,
      endDate: end ? clampDate(end, minDate, maxDate) : undefined,
      key: "selection",
    }),
    [minDate, maxDate],
  );

  const openPicker = (target: HTMLElement) => {
    if (disabled) return;
    setPending(toRange(committed));
    setCurrentMonth(
      clampDate(committed[0] ?? new Date(), minDate, maxDate),
    );
    setCalendarKey((k) => k + 1);
    setAnchorEl(target);
    onOpen?.();
  };

  const closePicker = () => {
    setAnchorEl(null);
    setMonthAnchor(null);
    setYearAnchor(null);
    onClose?.();
  };

  /** Close without applying: pending selection is discarded. */
  const cancelPicker = () => {
    setPending(toRange(committed));
    closePicker();
  };

  const handleChange = (item: RangeKeyDict) => {
    const sel = item.selection;
    if (!sel) return;
    if (mode === "single") {
      const day = sel.startDate ?? sel.endDate;
      setPending([clampRange(day, day)]);
      return;
    }
    const next = clampRange(sel.startDate, sel.endDate);
    setPending([next]);
    if (next.startDate) setCurrentMonth(next.startDate);
  };

  const selectMonthYear = (year: number, month: number) => {
    const start = startOfMonth(new Date(year, month, 1));
    const end = endOfMonth(start);
    setPending([clampRange(start, end)]);
    setCurrentMonth(start);
  };

  const handleMonthJump = (month: number) => {
    setMonthAnchor(null);
    if (mode === "month-year") {
      const year = (pending[0]?.startDate ?? currentMonth).getFullYear();
      selectMonthYear(year, month);
    } else {
      // Navigation only: jumping months must not change the selection.
      // Remount so react-date-range actually shows the jumped-to month.
      setCurrentMonth(
        clampDate(
          new Date(currentMonth.getFullYear(), month, 1),
          minDate,
          maxDate,
        ),
      );
      setCalendarKey((k) => k + 1);
    }
  };

  const handleYearJump = (year: number) => {
    setYearAnchor(null);
    if (mode === "month-year") {
      const month = (pending[0]?.startDate ?? currentMonth).getMonth();
      selectMonthYear(year, month);
    } else {
      setCurrentMonth(
        clampDate(new Date(year, currentMonth.getMonth(), 1), minDate, maxDate),
      );
      setCalendarKey((k) => k + 1);
    }
  };

  const handleReset = () => {
    setPending(toRange(EMPTY));
    setCurrentMonth(clampDate(new Date(), minDate, maxDate));
    // Remount: empty display range is a sentinel (see EMPTY_SENTINEL), so the
    // calendar must re-read shownDate instead of focusing the sentinel.
    setCalendarKey((k) => k + 1);
  };

  const handleApply = () => {
    const start = pending[0]?.startDate ?? null;
    const end = mode === "single" ? start : (pending[0]?.endDate ?? null);
    const next: DateRangeValue = [start, end];
    if (!isControlled) setUncontrolledValue(next);
    onChange?.(next);
    closePicker();
  };

  const monthYearDisabled = (year: number, month: number) => {
    const start = startOfMonth(new Date(year, month, 1));
    const end = endOfMonth(start);
    if (minDate && end < minDate) return true;
    if (maxDate && start > maxDate) return true;
    return false;
  };

  // Navigation context falls back to the current month, but nothing is
  // highlighted as selected until a pending selection actually exists.
  const hasPendingSelection = Boolean(pending[0]?.startDate);
  const selectedMonth = (pending[0]?.startDate ?? currentMonth).getMonth();
  const selectedYear = (pending[0]?.startDate ?? currentMonth).getFullYear();
  const showPresets = mode === "range" && presets !== false;

  return (
    <Stack
      direction="column"
      spacing={1}
      alignItems="flex-start"
      className={className}
      style={style}
      sx={sx}
    >
      <TextField
        id={id}
        name={name}
        fullWidth={fullWidth}
        focused={open}
        size={size}
        label={label}
        helperText={helperText}
        error={error}
        disabled={disabled}
        placeholder={placeholder ?? title ?? "Select"}
        value={displayValue}
        onClick={(e) => openPicker(e.currentTarget)}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " " || e.key === "ArrowDown") {
            e.preventDefault();
            openPicker(e.currentTarget);
          }
        }}
        InputProps={{
          readOnly: true,
          endAdornment: (
            <InputAdornment position="end">
              <Box
                component="span"
                sx={{ display: "inline-flex", color: "text.secondary" }}
              >
                <CalendarIcon />
              </Box>
            </InputAdornment>
          ),
        }}
        inputProps={{
          "aria-haspopup": "dialog",
          "aria-expanded": open,
          "aria-controls": open ? popoverId : undefined,
          "aria-label": ariaLabel ?? label ?? placeholder ?? title ?? "Select date",
        }}
        sx={{
          "& .MuiInputLabel-root": { maxWidth: "calc(100% - 60px)" },
          "& .MuiInputBase-input": { cursor: disabled ? "default" : "pointer" },
        }}
      />

      <Popover
        id={popoverId}
        open={open}
        anchorEl={anchorEl}
        onClose={cancelPicker}
        anchorOrigin={{ vertical: "bottom", horizontal: "left" }}
        transformOrigin={{ vertical: "top", horizontal: "left" }}
        PaperProps={{
          role: "dialog",
          onKeyDown: handleCalendarKeyDown,
          "aria-label": ariaLabel ?? label ?? placeholder ?? title ?? "Select date",
          sx: {
            position: "relative",
            overflow: "visible",
            backdropFilter: "blur(20px)",
            backgroundColor: alpha(theme.palette.background.default, 0.9),
            backgroundImage: POPOVER_BACKGROUND_IMAGE,
            backgroundRepeat: "no-repeat",
            backgroundSize: "50%, 50%",
            backgroundPosition: "right top, left bottom",
            borderRadius: 1,
            boxShadow: theme.shadows[8],
            // min-content, not fit-content: the day grid's max-content width
            // is every day on one line, which stretched the popover to the
            // full viewport. min-content is driven by the fixed-width
            // calendar (27.667em) and preset sidebar.
            width: "min-content",
            maxWidth: "calc(100vw - 16px)",
            maxHeight: "calc(100dvh - 16px)",
          },
        }}
      >
        {/* Arrow, as in the original CustomPopover */}
        <Box
          aria-hidden="true"
          sx={{
            width: 14,
            height: 14,
            position: "absolute",
            top: 0,
            left: 14,
            transform: "translate(0, -50%) rotate(135deg)",
            borderBottomLeftRadius: "3.5px",
            clipPath: "polygon(0% 0%, 100% 100%, 0% 100%)",
            zIndex: 1,
            backgroundColor: theme.palette.background.paper,
            border: "1px solid",
            borderColor:
              theme.palette.mode === "dark"
                ? "rgba(0,0,0,0.12)"
                : "rgba(125,125,125,0.12)",
          }}
        />
        <Box
          sx={{
            borderRadius: 1,
            border: `1px solid ${theme.palette.divider}`,
            overflow: "auto",
            width: "min-content",
            maxWidth: "calc(100vw - 16px)",
            maxHeight: "calc(100dvh - 16px)",
            // The custom month/year jump header above replaces the
            // calendar's own "December 2026" title; keep only prev/next.
            "& .rdrMonthAndYearPickers": { display: "none" },
            "& .rdrMonthAndYearWrapper, & .rdrMonths, & .rdrCalendarWrapper, & .rdrDefinedRangesWrapper, & .rdrStaticRange":
              {
                backgroundColor: "transparent!important",
                color: `${theme.palette.text.primary}!important`,
              },
            "& .rdrDefinedRangesWrapper": {
              borderColor: `${theme.palette.divider}!important`,
              ...(isSmallScreen
                ? {
                    width: "100%!important",
                    height: "auto!important",
                    borderRight: "none!important",
                    borderBottom: `1px solid ${theme.palette.divider}!important`,
                  }
                : { height: "100%!important" }),
            },
            // NOTE: keep each selector in a single sx key — a duplicate
            // "& .rdrStaticRange" key silently overwrote the mobile flex
            // rule, stacking presets as full-width rows.
            "& .rdrStaticRange": {
              borderColor: `${theme.palette.divider}!important`,
              ...(isSmallScreen
                ? {
                    flex: "1 1 33%!important",
                    minWidth: 0,
                    boxSizing: "border-box",
                  }
                : {}),
            },
            ...(isSmallScreen
              ? {
                  "& .rdrStaticRanges": {
                    display: "flex",
                    flexDirection: "row",
                    flexWrap: "wrap",
                  },
                  "& .rdrInputRanges": {
                    display: "flex",
                    flexDirection: "row",
                    padding: "4px 0!important",
                  },
                  "& .rdrInputRange": {
                    flex: "1 1 50%",
                    minWidth: 0,
                    padding: "4px 8px!important",
                  },
                  "& .rdrMonth": {
                    width: "min(27.667em, calc(100vw - 48px))!important",
                  },
                }
              : {}),
            "& .rdrStaticRangeSelected > .rdrStaticRangeLabel": {
              fontWeight: "700!important",
              backgroundColor: `${alpha(theme.palette.primary.main, 0.1)}!important`,
              color: `${theme.palette.primary.main}!important`,
            },
            "& .rdrStaticRangeLabel": {
              backgroundColor: "transparent !important",
              ...(isSmallScreen
                ? {
                    padding: "8px 6px!important",
                    textAlign: "center" as const,
                    whiteSpace: "nowrap" as const,
                  }
                : {}),
            },
            "& .rdrStaticRangeLabel:hover": {
              backgroundColor: `${alpha(theme.palette.primary.main, 0.15)}!important`,
            },
            "& .rdrInputRangeInput": {
              borderColor: `${theme.palette.divider}!important`,
              backgroundColor: "transparent!important",
              color: `${theme.palette.text.primary}!important`,
            },
            "& .rdrInputRangeInput:hover": {
              borderColor: `${theme.palette.common.white}!important`,
            },
            "& .rdrInputRangeInput:focus": {
              borderColor: `${theme.palette.primary.main}!important`,
            },
            "& .rdrNextPrevButton": {
              backgroundColor: `${
                theme.palette.mode === "dark"
                  ? alpha(theme.palette.background.default, 0.6)
                  : alpha(theme.palette.grey[300], 0.4)
              }!important`,
              color: `${theme.palette.text.primary}!important`,
            },
            "& .rdrNextPrevButton:hover": {
              backgroundColor: `${
                theme.palette.mode === "dark"
                  ? alpha(theme.palette.background.default, 0.9)
                  : alpha(theme.palette.grey[300], 0.9)
              }!important`,
              color: `${theme.palette.text.primary}!important`,
            },
            "& .rdrDayNumber, & .rdrDayNumber > span": {
              fontWeight: "500!important",
              color: `${theme.palette.text.primary}!important`,
            },
            "& .rdrDayPassive, & .rdrDayPassive > .rdrDayNumber > span": {
              color: `${theme.palette.text.secondary} !important`,
            },
            "& .rdrDayNumber:hover": {
              backgroundColor: `${alpha(theme.palette.primary.main, 0.08)}!important`,
              borderRadius: 50,
            },
            "& .rdrStartEdge ~ .rdrDayNumber > span, & .rdrInRange ~ .rdrDayNumber > span, & .rdrEndEdge ~ .rdrDayNumber > span":
              {
                color: `${theme.palette.common.white} !important`,
              },
          }}
        >
          {mode !== "month-year" && (
            <Stack
              direction="row"
              justifyContent="space-between"
              px={1.5}
              py={1}
              borderBottom={`1px solid ${theme.palette.divider}`}
            >
              <Button
                size="small"
                aria-haspopup="menu"
                aria-expanded={Boolean(monthAnchor)}
                aria-label={`${labels?.selectMonth ?? "Select month"}: ${months[currentMonth.getMonth()]}`}
                onClick={(e) => setMonthAnchor(e.currentTarget)}
              >
                {months[currentMonth.getMonth()]}
              </Button>
              <Button
                size="small"
                aria-haspopup="menu"
                aria-expanded={Boolean(yearAnchor)}
                aria-label={`${labels?.selectYear ?? "Select year"}: ${currentMonth.getFullYear()}`}
                onClick={(e) => setYearAnchor(e.currentTarget)}
              >
                {currentMonth.getFullYear()}
              </Button>
            </Stack>
          )}

          <Stack direction={isSmallScreen ? "column" : "row"}>
            {showPresets && (
              <DefinedRange
                ranges={pending}
                onChange={handleChange}
                staticRanges={staticRanges}
                inputRanges={showInputRanges ? undefined : []}
              />
            )}

            {(mode === "single" || mode === "range") && (
              <DateRange
                key={calendarKey}
                ranges={displayRanges}
                ariaLabels={{
                  prevButton: "Previous month",
                  nextButton: "Next month",
                }}
                onChange={handleChange}
                moveRangeOnFirstSelection={false}
                preventSnapRefocus
                dragSelectionEnabled
                showMonthAndYearPickers={false}
                months={1}
                showDateDisplay={false}
                shownDate={currentMonth}
                onShownDateChange={setCurrentMonth}
                rangeColors={[theme.palette.primary.main]}
                minDate={minDate}
                maxDate={maxDate}
                locale={locale}
                weekStartsOn={weekStartsOn}
              />
            )}

            {mode === "month-year" && (
              <Stack
                direction="column"
                p={2}
                spacing={2}
                sx={{
                  // Explicit width: min-content popover sizing otherwise
                  // squeezes the grids until month names overlap.
                  width: isSmallScreen
                    ? "min(340px, calc(100vw - 16px))"
                    : 560,
                  boxSizing: "border-box",
                }}
              >
                <Typography variant="h6">
                  {labels?.selectMonthYear ?? "Select Month and Year"}
                </Typography>
                <Stack direction={isSmallScreen ? "column" : "row"}>
                  <Box
                    sx={{
                      p: 1,
                      flex: "1.4 1 0",
                      minWidth: 0,
                      display: "grid",
                      gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
                      gap: 1,
                    }}
                  >
                    {months.map((m, i) => (
                      <Button
                        key={m}
                        size="small"
                        disabled={monthYearDisabled(selectedYear, i)}
                        aria-pressed={hasPendingSelection && selectedMonth === i}
                        onClick={() => selectMonthYear(selectedYear, i)}
                        color={
                          hasPendingSelection && selectedMonth === i
                            ? "primary"
                            : "inherit"
                        }
                        variant={
                          hasPendingSelection && selectedMonth === i
                            ? "contained"
                            : "text"
                        }
                        sx={{
                          minWidth: 0,
                          px: 0.5,
                          fontWeight:
                            hasPendingSelection && selectedMonth === i
                              ? 600
                              : 400,
                        }}
                      >
                        {m}
                      </Button>
                    ))}
                  </Box>
                  <Box
                    sx={{
                      p: 1,
                      flex: "1 1 0",
                      minWidth: 0,
                      display: "grid",
                      gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
                      gap: 1,
                    }}
                  >
                    {years.map((y) => (
                      <Button
                        key={y}
                        size="small"
                        disabled={monthYearDisabled(y, selectedMonth)}
                        aria-pressed={hasPendingSelection && selectedYear === y}
                        onClick={() => selectMonthYear(y, selectedMonth)}
                        color={
                          hasPendingSelection && selectedYear === y
                            ? "primary"
                            : "inherit"
                        }
                        variant={
                          hasPendingSelection && selectedYear === y
                            ? "contained"
                            : "text"
                        }
                        sx={{
                          minWidth: 0,
                          px: 0.5,
                          fontWeight:
                            hasPendingSelection && selectedYear === y
                              ? 600
                              : 400,
                        }}
                      >
                        {y}
                      </Button>
                    ))}
                  </Box>
                </Stack>
              </Stack>
            )}
          </Stack>

          <Stack
            direction="row"
            justifyContent="flex-end"
            spacing={1}
            p={1}
            borderTop={`1px solid ${theme.palette.divider}`}
          >
            {showCancel && (
              <Button size="small" color="inherit" onClick={cancelPicker}>
                {labels?.cancel ?? "Cancel"}
              </Button>
            )}
            <Button size="small" onClick={handleReset}>
              {labels?.reset ?? "Reset"}
            </Button>
            <Button size="small" variant="contained" onClick={handleApply}>
              {labels?.apply ?? "Apply"}
            </Button>
          </Stack>
        </Box>
      </Popover>

      <Menu
        anchorEl={monthAnchor}
        open={Boolean(monthAnchor)}
        onClose={() => setMonthAnchor(null)}
        aria-label={labels?.selectMonth ?? "Select month"}
      >
        {months.map((m, i) => (
          <MenuItem
            key={m}
            selected={currentMonth.getMonth() === i}
            onClick={() => handleMonthJump(i)}
          >
            {m}
          </MenuItem>
        ))}
      </Menu>

      <Menu
        anchorEl={yearAnchor}
        open={Boolean(yearAnchor)}
        onClose={() => setYearAnchor(null)}
        aria-label={labels?.selectYear ?? "Select year"}
      >
        {years.map((y) => (
          <MenuItem
            key={y}
            selected={currentMonth.getFullYear() === y}
            onClick={() => handleYearJump(y)}
          >
            {y}
          </MenuItem>
        ))}
      </Menu>
    </Stack>
  );
}

/** Original DevX POS component name, kept as a drop-in alias. */
export const DateRangePickerCustom = XubsDatePicker;

export default XubsDatePicker;
