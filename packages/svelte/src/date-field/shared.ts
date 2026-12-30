import { DatePicker } from "@ui-sdk/svelte/date-picker";
// Written by scripts/svelte-from-solid.ts from packages/solid/src/date-field.tsx. Change that file and run `bun run svelte`.
import type { ComponentProps } from "svelte";

import type { Without } from "../content.ts";
import type { FrameProps } from "../field.ts";

/** Names a screen reader speaks. Pass them on a page that is not in English. */
export type DateLabels = {
  /** The calendar button. "Choose date" by default. */
  open?: string;
  previous?: string;
  next?: string;
};

export type Picker = ComponentProps<typeof DatePicker>;

export type SharedProps = FrameProps &
  Without<
    Picker,
    | "name"
    | "disabled"
    | "class"
    | "children"
    | "mode"
    | "value"
    | "defaultValue"
    | "onValueChange"
    | "placeholder"
  > & { labels?: DateLabels };

export type ChangeDetails = Parameters<NonNullable<Picker["onValueChange"]>>[1];

export const PART_KEYS = ["labels", "presets", "placeholder"] as const;

export type DateFieldProps = SharedProps & {
  /** An ISO date such as "2026-10-12", or null. */
  value?: string | null;
  defaultValue?: string | null;
  onValueChange?: (value: string | null, details: ChangeDetails) => void;
  placeholder?: string;
  /** Buttons under the calendar that pick a date. */
  presets?: { label: string; value: string }[];
};

export type DateRange = [start: string, end: string];

export type DateRangeFieldProps = SharedProps & {
  /** Two ISO dates, start and end, or null. */
  value?: DateRange | null;
  defaultValue?: DateRange | null;
  onValueChange?: (value: DateRange | null, details: ChangeDetails) => void;
  /** Months side by side, 2 by default. A window under 40rem shows one. */
  months?: number;
  placeholder?: { start?: string; end?: string };
  /** Buttons under the calendar that pick a range, such as the last 7 days. */
  presets?: { label: string; value: DateRange }[];
  labels?: DateLabels & {
    /** The first input. The field's label by default. */
    start?: string;
    /** The second input. "End date" by default. */
    end?: string;
  };
};

// An undefined aria-label would replace the part's own name.
export const named = (label?: string) => (label ? { "aria-label": label } : {});
