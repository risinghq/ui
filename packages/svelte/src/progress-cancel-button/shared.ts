// Written by scripts/svelte-from-solid.ts from packages/solid/src/progress-cancel-button.tsx. Change that file and run `bun run svelte`.
import type { Content } from "../content.ts";

export type ProgressCancelButtonProps = {
  label: string;
  /** While the work runs, such as "Updating". Defaults to "Working". */
  busyLabel?: string;
  /** Once it is done. Defaults to "Done". */
  doneLabel?: string;
  /** Names the round button. Defaults to "Cancel". */
  cancelLabel?: string;
  /** Read out once it is stopped. Defaults to "Cancelled". */
  cancelledLabel?: string;
  /** Read out when it fails. Defaults to "Failed". */
  failedLabel?: string;
  /** Replaces the arrow. */
  icon?: Content;
  /**
   * Starts the work. Call `report` with a percentage as it advances. The
   * button is busy until the promise settles. `signal` aborts when the round
   * button is pressed: stop the work then.
   */
  action: (
    report: (percent: number) => void,
    signal: AbortSignal,
  ) => Promise<unknown>;
  /** Runs when the round button stops the work. */
  onCancel?: () => void;
  /** Runs when the action fails, after the button is back. */
  onError?: (error: unknown) => void;
  /** The work cannot say how far it is. */
  indeterminate?: boolean;
  disabled?: boolean;
  class?: string;
};
