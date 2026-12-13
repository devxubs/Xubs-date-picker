import { format, type Locale } from "date-fns";

export type DatePickerMode = "single" | "range" | "month-year";

/** Controlled value: `[start, end]`. In single mode both entries are the same day. */
export type DateRangeValue = [Date | null, Date | null];

/** Clamp a date into `[minDate, maxDate]` (either bound may be omitted). */
export function clampDate(
  date: Date,
  minDate?: Date,
  maxDate?: Date,
): Date {
  if (minDate && date < minDate) return new Date(minDate);
  if (maxDate && date > maxDate) return new Date(maxDate);
  return date;
}

export interface FormatDateRangeOptions {
  mode?: DatePickerMode;
  /** date-fns format for single/range display. Default `"dd MMM yyyy"`. */
  dateFormat?: string;
  /** date-fns format for month-year display. Default `"MMMM yyyy"`. */
  monthYearFormat?: string;
  locale?: Locale;
}

/**
 * Format a value exactly as the picker's input displays it.
 * Returns `""` when there is nothing to show.
 */
export function formatDateRangeValue(
  value: DateRangeValue,
  options: FormatDateRangeOptions = {},
): string {
  const {
    mode = "range",
    dateFormat = "dd MMM yyyy",
    monthYearFormat = "MMMM yyyy",
    locale,
  } = options;
  const [start, end] = value;
  if (!start) return "";
  if (mode === "single") return format(start, dateFormat, { locale });
  if (mode === "month-year") return format(start, monthYearFormat, { locale });
  return end
    ? `${format(start, dateFormat, { locale })} - ${format(end, dateFormat, { locale })}`
    : "";
}
