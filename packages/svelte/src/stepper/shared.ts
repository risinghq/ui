import type { Stepper as StepperRoot } from "@ui-sdk/svelte/stepper";
import type { ComponentProps } from "svelte";

// Written by scripts/svelte-from-solid.ts from packages/solid/src/stepper.tsx. Change that file and run `bun run svelte`.
import type { Content, Without } from "../content.ts";

export type Step = {
  value: string;
  title: Content;
  description?: Content;
  /** What the step shows while it is open. It stays in the page, hidden, so
   * what someone typed in it is kept. */
  content?: Content;
  /** Steps before the open one count as complete by default. */
  completed?: boolean;
  disabled?: boolean;
};

export type Own = {
  steps: Step[];
  /** Names the stepper for assistive technology. */
  label: string;
  /** The words on the buttons under the step. */
  labels?: { previous?: string; next?: string };
  /** Takes the place of Next on the last step, such as a submit button. */
  finish?: Content;
};

export type StepperProps = Own &
  Without<ComponentProps<typeof StepperRoot>, keyof Own | "children">;
