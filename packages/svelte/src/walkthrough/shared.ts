// Written by scripts/svelte-from-solid.ts from packages/solid/src/walkthrough.tsx. Change that file and run `bun run svelte`.
import type { Content } from "../content.ts";

export type WalkthroughNote = {
  /** The note's lead, such as the tool it applies to. */
  label: string;
  text: Content;
  /** Marks the note with the accent colour. */
  accent?: boolean;
};

export type WalkthroughStep = {
  title: string;
  /** What the step does, in a sentence or two. */
  text: Content;
  /** Short asides beneath the text. */
  notes?: WalkthroughNote[];
  /** The step's figure. Two or more children lay out in a two-column grid. */
  figure: Content;
  /** The caption that pops over the stage when the figure shows. */
  pill?: string;
};

export type WalkthroughProps = {
  /** Names the walkthrough. */
  label: string;
  steps: WalkthroughStep[];
};

export const number = (i: number) => String(i + 1).padStart(2, "0");
