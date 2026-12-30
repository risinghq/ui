// Written by scripts/svelte-from-solid.ts from packages/solid/src/step-nav.tsx. Change that file and run `bun run svelte`.

export type StepNavProps = {
  /** How many steps there are. */
  count: number;
  /** The step shown, from 0, or null before the start. */
  step: number | null;
  /** Runs with the step to show. Null is back before the start. */
  onStepChange?: (step: number | null) => void;
  /** Runs when the button is pressed at the last step. */
  onFinish?: () => void;
  /** Defaults to "Start". */
  startLabel?: string;
  /** Defaults to "Next". */
  nextLabel?: string;
  /** At the last step. Defaults to "Finish". */
  finishLabel?: string;
  /** Names the way back. Defaults to "Back". */
  backLabel?: string;
  /** Read out at each step. Defaults to "Step 1 of 3". */
  stepLabel?: (step: number, count: number) => string;
  class?: string;
};

export const LEFT = "M14.5 5 8 12l6.5 7";
export const RIGHT = "M9.5 5 16 12l-6.5 7";

export const stepOf = (step: number, count: number) =>
  `Step ${step} of ${count}`;
