import type { ChartInput, Values, Format } from "@risinghq/ui/chart";
// Written by scripts/svelte-from-solid.ts from packages/solid/src/chart.tsx. Change that file and run `bun run svelte`.
import type { HTMLAttributes } from "svelte/elements";

import type { Without, Content } from "../content.ts";

export type Attrs<E> = HTMLAttributes<E & EventTarget>;

/** A fraction as a custom property value, short enough to read in markup. */
export const f = (n: number) => String(Math.round(n * 1e4) / 1e4);
export const flag = (on: boolean) => (on ? "" : undefined);

export type ChartProps = Without<Attrs<HTMLElement>, "title"> &
  ChartInput & {
    title?: Content;
    description?: Content;
    /** Where the numbers come from, under the chart. */
    source?: Content;
    /** Names the plot for a screen reader; the title when it is text. */
    label?: string;
  };

export type LineChartProps = ChartProps & {
  /** Fills under each line. */
  area?: boolean;
};

export const OWN = [
  "labels",
  "series",
  "unit",
  "decimals",
  "zero",
  "references",
  "bands",
  "highlight",
  "title",
  "description",
  "source",
  "label",
  "area",
  "kind",
] as const;

export type SparklineProps = Attrs<HTMLSpanElement> & {
  values: Values;
  kind?: "line" | "area" | "bar";
  /** A dashed rule at this value, such as a target. */
  reference?: number;
  /** Names the sparkline for a screen reader; without it, it is hidden. */
  label?: string;
};

export interface BarListItem {
  /** Names the row, so each name appears once. */
  name: string;
  value: number;
  href?: string;
}

export type BarListProps = Attrs<HTMLOListElement> &
  Format & { items: readonly BarListItem[] };

export interface TrackerItem {
  /** No tone is a period with no data. */
  tone?: "success" | "warning" | "danger";
  /** The period and its state, shown on hover. */
  label: string;
}

export type TrackerProps = Attrs<HTMLDivElement> & {
  items: readonly TrackerItem[];
  /** Sums the row up for a screen reader, such as "99.9% uptime, 90 days". */
  label: string;
};
