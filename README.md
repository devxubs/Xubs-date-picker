# xubs-date-picker

MUI-themed React date picker with **single**, **range** and **month-year**
modes, a preset sidebar (Today, Yesterday, This Week, …), drag selection,
and Reset / Cancel / Apply footer. Extracted from the DevX POS date picker;
it follows your MUI theme (light/dark, primary color, radius, shadows).

- React 18+ · TypeScript · ESM + CJS + type declarations · tree-shakeable
- Peer dependencies: `react`, `react-dom`, `@mui/material` (v5.15+, v6 or v7)
- Runtime dependencies: `react-date-range`, `date-fns` (installed for you)

## Installation

```bash
npm install xubs-date-picker
# peers, if you don't already have them:
npm install react react-dom @mui/material @emotion/react @emotion/styled
```

Import the stylesheet once, anywhere in your app entry:

```ts
import "xubs-date-picker/styles.css";
```

Wrap your app in MUI's `ThemeProvider` as usual — the picker reads colors,
typography and shadows from your theme.

## Usage

### Range (default)

```tsx
import { useState } from "react";
import { XubsDatePicker, type DateRangeValue } from "xubs-date-picker";
import "xubs-date-picker/styles.css";

export function Example() {
  const [value, setValue] = useState<DateRangeValue>([null, null]);
  return (
    <XubsDatePicker
      size="small"
      title="Select date range"
      value={value}
      onChange={setValue}
      showCancel
    />
  );
}
```

The value is always `[start, end]`; `onChange` fires when the user clicks
**Apply**. Reset + Apply clears to `[null, null]`. Escape, backdrop click
and Cancel discard the pending selection.

### Single date

```tsx
<XubsDatePicker mode="single" size="small" value={value} onChange={setValue} />
// value is [day, day]
```

### Month / year

```tsx
<XubsDatePicker mode="month-year" size="small" title="Select Month" value={value} onChange={setValue} />
// value is [first day of month, last day of month]
```

### Min / max, format, locale

```tsx
import { bn } from "date-fns/locale";

<XubsDatePicker
  value={value}
  onChange={setValue}
  minDate={new Date(2026, 0, 1)}
  maxDate={new Date(2026, 11, 31)}
  dateFormat="yyyy-MM-dd"
  locale={bn}
/>
```

`locale` is a [date-fns locale object](https://date-fns.org/docs/Locale); it
localizes the calendar, month names and input formatting. Preset labels and
footer buttons remain English unless you pass custom `presets` / `labels`.

### Custom presets

```tsx
import { XubsDatePicker, createDefaultPresets } from "xubs-date-picker";

<XubsDatePicker
  value={value}
  onChange={setValue}
  presets={[
    ...createDefaultPresets(),
    {
      label: "Last 90 days",
      range: () => ({
        startDate: new Date(Date.now() - 89 * 86400000),
        endDate: new Date(),
      }),
    },
  ]}
/>
```

Pass `presets={false}` to hide the sidebar. Preset ranges are clamped to
`minDate` / `maxDate`.

### Uncontrolled

```tsx
<XubsDatePicker defaultValue={[new Date(), new Date()]} onChange={console.log} />
```

### Drop-in from DevX POS

The original component name and props still work:

```tsx
import DateRangePickerCustom from "xubs-date-picker";

<DateRangePickerCustom type="range" size="small" title="Filter by Date" value={value} onChange={setValue} />
```

(`type` is deprecated in favour of `mode`; `title` is the placeholder.)

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `value` | `[Date \| null, Date \| null]` | — | Controlled value. |
| `defaultValue` | `[Date \| null, Date \| null]` | `[null, null]` | Initial value when uncontrolled. |
| `onChange` | `(value) => void` | — | Called on Apply. |
| `mode` | `"single" \| "range" \| "month-year"` | `"range"` | Selection mode. |
| `type` | same as `mode` | — | Deprecated alias for `mode`. |
| `size` | `"small" \| "medium"` | MUI default | Input size. |
| `title` | `string` | `"Select"` | Placeholder text. |
| `placeholder` | `string` | — | Placeholder; overrides `title`. |
| `label` | `string` | — | MUI TextField label. |
| `helperText` / `error` | `ReactNode` / `boolean` | — | MUI TextField helper text / error state. |
| `fullWidth` | `boolean` | `true` | Stretch the input. |
| `disabled` | `boolean` | `false` | Disable the picker. |
| `className` / `style` / `sx` | — | — | Root element styling. |
| `id` / `name` / `aria-label` | `string` | — | Input attributes. |
| `showCancel` | `boolean` | `false` | Show a Cancel button in the footer. |
| `minDate` / `maxDate` | `Date` | — | Selectable bounds (inclusive). |
| `dateFormat` | `string` | `"dd MMM yyyy"` | date-fns format, single/range input. |
| `monthYearFormat` | `string` | `"MMMM yyyy"` | date-fns format, month-year input. |
| `locale` | date-fns `Locale` | English | Calendar + formatting locale. |
| `weekStartsOn` | `0–6` | locale default | First day of the week. |
| `presets` | `boolean \| DateRangePreset[]` | `true` | Preset sidebar (range mode). |
| `showInputRanges` | `boolean` | `true` | "Days up to / starting today" inputs. |
| `labels` | `{ apply, reset, cancel, selectMonthYear, selectMonth, selectYear }` | English | Text overrides. |
| `onOpen` / `onClose` | `() => void` | — | Popover open/close callbacks. |

## Exports

- `XubsDatePicker` (also default export, and `DateRangePickerCustom` alias)
- Types: `XubsDatePickerProps`, `DateRangeValue`, `DatePickerMode`,
  `DateRangePreset`, `DatePickerLabels`, `FormatDateRangeOptions`
- `createDefaultPresets(now?)` — the six original presets, dates computed fresh
- `formatDateRangeValue(value, options?)` — format a value as the input shows it
- `clampDate(date, min?, max?)`

## Accessibility

The input is a read-only text field with `aria-haspopup="dialog"` and
`aria-expanded`; it opens on click, Enter, Space or ArrowDown. The popover is
a labelled dialog; Escape discards the pending selection. Month/year jump
controls are real menus, and month-year choices expose `aria-pressed`.

The calendar uses a roving tabindex: exactly one day is in the Tab order
(the focused day, else the selection start, else today, else the first
enabled day). Arrow keys move focus by one day (Left/Right) or one week
(Up/Down), skipping disabled days; Home and End jump to the first and last
enabled day of the visible month. Arrow-key navigation stays within the
visible month — use the previous/next buttons or the month/year menus to
change months. Enter or Space selects the focused day. Each day exposes a
full-date `aria-label` (for example "13 December 2026, selected") instead of
a bare day number.

## Notes

- Next.js App Router: the bundle carries a `"use client"` directive, so you
  can import the picker from a Server Component file. Other bundlers ignore it.
- The popover never exceeds the viewport; on small screens the preset
  sidebar stacks above the calendar and wraps.

## Demo

```bash
npm install
npm run build   # demo imports the built styles.css export
npm run demo
```

## License

MIT © Xubayer Ahmed (DevXub)
