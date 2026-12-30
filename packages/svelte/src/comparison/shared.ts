import type { HTMLAttributes } from "svelte/elements";

// Written by scripts/svelte-from-solid.ts from packages/solid/src/comparison.tsx. Change that file and run `bun run svelte`.
import type { Content, Without } from "../content.ts";

/** true is included, false is not, and text is included with that limit. */
export type ComparisonCell = boolean | Content;

export type ComparisonRow = {
  label: Content;
  /** Explains the row in a tooltip on its label. */
  about?: Content;
  /** A short mark after the label, such as "Add-on". */
  tag?: Content;
  /** One cell per plan, or one cell that holds for every plan. */
  cells: ComparisonCell | ComparisonCell[];
};

export type ComparisonGroup = { title?: Content; rows: ComparisonRow[] };

export type ComparisonProps = Without<HTMLAttributes<HTMLElement>, "title"> & {
  title?: Content;
  description?: Content;
  /** The plan names, one column each. */
  plans: string[];
  groups: ComparisonGroup[];
  /** The header of the label column. */
  label?: string;
  /** Names the plan picker a narrow screen shows. */
  pick?: string;
  /** Read for a true and a false cell. */
  included?: string;
  excluded?: string;
};

export const cellsOf = (row: ComparisonRow, count: number): ComparisonCell[] =>
  Array.isArray(row.cells)
    ? row.cells
    : Array.from({ length: count }, () => row.cells as ComparisonCell);
