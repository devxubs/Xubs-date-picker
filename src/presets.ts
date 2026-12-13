import {
  addDays,
  addMonths,
  endOfDay,
  endOfMonth,
  endOfWeek,
  isSameDay,
  startOfDay,
  startOfMonth,
  startOfWeek,
} from "date-fns";

/** A preset range shown in the sidebar (range mode only). */
export interface DateRangePreset {
  label: string;
  /** Returns the range to select when the preset is clicked. */
  range: () => { startDate: Date; endDate: Date };
  /**
   * Whether this preset matches the current pending selection.
   * Defaults to a same-day comparison of start and end.
   */
  isSelected?: (range: { startDate?: Date; endDate?: Date }) => boolean;
}

function preset(
  label: string,
  range: () => { startDate: Date; endDate: Date },
): DateRangePreset {
  return {
    label,
    range,
    isSelected: (current) => {
      const defined = range();
      return Boolean(
        current.startDate &&
          current.endDate &&
          isSameDay(current.startDate, defined.startDate) &&
          isSameDay(current.endDate, defined.endDate),
      );
    },
  };
}

/**
 * The original preset sidebar: Today, Yesterday, This Week, Last Week,
 * This Month, Last Month. Dates are computed when this is called
 * (not at module import), so they never go stale in a long-lived app.
 */
export function createDefaultPresets(now: Date = new Date()): DateRangePreset[] {
  return [
    preset("Today", () => ({
      startDate: startOfDay(now),
      endDate: endOfDay(now),
    })),
    preset("Yesterday", () => ({
      startDate: startOfDay(addDays(now, -1)),
      endDate: endOfDay(addDays(now, -1)),
    })),
    preset("This Week", () => ({
      startDate: startOfWeek(now),
      endDate: endOfWeek(now),
    })),
    preset("Last Week", () => ({
      startDate: startOfWeek(addDays(now, -7)),
      endDate: endOfWeek(addDays(now, -7)),
    })),
    preset("This Month", () => ({
      startDate: startOfMonth(now),
      endDate: endOfMonth(now),
    })),
    preset("Last Month", () => ({
      startDate: startOfMonth(addMonths(now, -1)),
      endDate: endOfMonth(addMonths(now, -1)),
    })),
  ];
}
