// Written by scripts/svelte-from-solid.ts from packages/solid/src/ink.tsx. Change that file and run `bun run svelte`.
import type { InkStroke, InkLabels } from "@risinghq/ui/ink";

import type { Content } from "../content.ts";

export type InkProps = {
  /** What the sheet is for, such as "Working for question 3". */
  label: string;
  /** What the sheet shows first. Mount a new sheet to show another drawing. */
  defaultValue?: InkStroke[];
  /** Receives every stroke after each change, as plain data to save. */
  onValueChange?: (strokes: InkStroke[]) => void;
  /** The names of the buttons, for another language. */
  labels?: Partial<InkLabels>;
  /** Lets the sheet's keys work from anywhere on the page, for its main sheet. */
  pageKeys?: boolean;
  /** The caller's own buttons, after the sheet's. Give each `data-slot="ink-action"`. */
  actions?: Content;
  /** Printed on the paper: ink goes over it, and nothing moves or erases it. */
  children?: Content;
  class?: string;
};
