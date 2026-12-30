// Written by scripts/svelte-from-solid.ts from packages/solid/src/confirm-split-button.tsx. Change that file and run `bun run svelte`.
import type { Content } from "../content.ts";

export type ConfirmSplitButtonProps = {
  /** Names the round button, such as "Delete the draft". */
  label: string;
  /** What the round button shows. Defaults to a bin. */
  icon?: Content;
  /** On the button that acts. Defaults to "Confirm". */
  confirmLabel?: string;
  /** On the button that goes back. Defaults to "Cancel". */
  cancelLabel?: string;
  /** Read out while the action runs. Defaults to "Working". */
  busyLabel?: string;
  /** Read out once it has run. Defaults to "Done". */
  doneLabel?: string;
  /** Read out when it fails. Defaults to "Failed". */
  failedLabel?: string;
  /** What to do. The button waits for the promise it returns, if any. */
  action: () => unknown;
  /** Runs when the action fails, with the two buttons still there. */
  onError?: (error: unknown) => void;
  /** Runs when the question is dropped. */
  onCancel?: () => void;
  disabled?: boolean;
  class?: string;
};
