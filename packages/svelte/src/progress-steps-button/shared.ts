// Written by scripts/svelte-from-solid.ts from packages/solid/src/progress-steps-button.tsx. Change that file and run `bun run svelte`.
import type { ProgressStep } from "@risinghq/ui/progress-steps-button";

export type ProgressStepsButtonProps = {
  /** What each press does, in order. After the last comes the first. */
  steps: readonly ProgressStep[];
  /** Read out when a step fails. Defaults to "Failed". */
  failedLabel?: string;
  /** Runs when a step fails, after the button is back at that step. */
  onError?: (error: unknown) => void;
  /** Runs when the button moves to a step, with its place in `steps`. */
  onStep?: (index: number) => void;
  disabled?: boolean;
  class?: string;
};
