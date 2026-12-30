// Written by scripts/svelte-from-solid.ts from packages/solid/src/wall-calendar.tsx. Change that file and run `bun run svelte`.
import type { DayMark as Mark } from "@risinghq/ui/wall-calendar";
import type { CalendarOptions } from "@ui-sdk/svelte/calendar";
import type { Snippet } from "svelte";

export type DayMark = Mark & {
  /** Drawn on the day, filling a small rounded tile. */
  icon: Snippet;
};

export type WallCalendarProps = Pick<
  CalendarOptions,
  | "month"
  | "defaultMonth"
  | "onMonthChange"
  | "min"
  | "max"
  | "today"
  | "timeZone"
  | "weekStartsOn"
> & {
  /** Names the calendar for assistive tech. */
  label: string;
  /** What falls on which day. A day draws its first two marks. */
  marks?: DayMark[];
  /** The selected ISO date. Pass it to control the calendar. */
  value?: string | null;
  defaultValue?: string | null;
  onValueChange?: (date: string | null) => void;
  /** Fixed, so the server and the browser print the same names. */
  locale?: string;
  /** Names the two buttons in another language. */
  labels?: { previous: string; next: string };
  class?: string;
};

export const NO_MARKS: DayMark[] = [];
