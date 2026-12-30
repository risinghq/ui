// Written by scripts/svelte-from-solid.ts from packages/solid/src/waterfall.tsx. Change that file and run `bun run svelte`.
import {
  type WaterfallDataItem,
  Waterfall as WaterfallRoot,
} from "@ui-sdk/svelte/waterfall";
import type { Snippet, ComponentProps } from "svelte";

import type { Without } from "../content.ts";

/** A span: `value`, `label`, `start`, `duration` and `children`. */
export type Span = WaterfallDataItem;

export type WaterfallColumn = {
  label: string;
  cell: Snippet<[span: Span]>;
};

export type Own = {
  items: Span[];
  /** Names the grid for assistive technology. */
  label: string;
  /** The heading over the names. */
  heading?: string;
  /** Cells between the name and the bar, such as a status or a size. */
  columns?: WaterfallColumn[];
  /** Moments to draw a line at, such as the first paint. */
  marks?: { time: number; label: string }[];
  /** The colour of a span's bar, such as "var(--chart-2)". */
  color?: (span: Span) => string | undefined;
  /** The most labels the axis shows. */
  maxTicks?: number;
  /** Times to label on the axis in place of round ones, such as the first of
   * each month on a roadmap. */
  ticks?: { time: number; label: string }[];
};

export type WaterfallProps = Own &
  Without<ComponentProps<typeof WaterfallRoot>, keyof Own | "children">;
