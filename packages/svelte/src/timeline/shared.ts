import { formatDate, type ISODate } from "@ui-sdk/svelte/date";
import type { Timeline as TimelineRoot } from "@ui-sdk/svelte/timeline";
import type { ComponentProps } from "svelte";

// Written by scripts/svelte-from-solid.ts from packages/solid/src/timeline.tsx. Change that file and run `bun run svelte`.
import type { Content, Without } from "../content.ts";

export type TimelineEvent = {
  title: Content;
  /** The date or moment, such as "2026-03-14" or "2026-03-14T09:30Z". */
  date?: string;
  /** The words for the date. A plain date prints in the timeline's language. */
  when?: Content;
  description?: Content;
  status?: "complete" | "current" | "upcoming";
  /** An icon for the marker, which is a dot without one. */
  icon?: Content;
};

export type Own = {
  items: TimelineEvent[];
  /** Names the list for assistive technology. */
  label: string;
  /** The language of the dates, such as "es-PE". English by default. */
  language?: string;
};

export type TimelineProps = Own &
  Without<ComponentProps<typeof TimelineRoot>, keyof Own | "children">;

export function printed(date: string, language = "en") {
  return /^\d{4}-\d\d-\d\d$/.test(date)
    ? formatDate(date as ISODate, language, { dateStyle: "medium" })
    : date;
}
