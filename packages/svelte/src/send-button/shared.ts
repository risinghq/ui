// Written by scripts/svelte-from-solid.ts from packages/solid/src/send-button.tsx. Change that file and run `bun run svelte`.
import type { Content } from "../content.ts";

export type SendButtonProps = {
  /** Defaults to "Send". */
  label?: string;
  /** Beside the seconds left, and read out. Defaults to "Sending". */
  busyLabel?: string;
  /** What a press does while it counts, read out. Defaults to "Undo". */
  undoLabel?: string;
  /** Read out once it is taken back. Defaults to "Not sent". */
  undoneLabel?: string;
  /** Read out once it is sent. Defaults to "Sent". */
  doneLabel?: string;
  /** Read out when it fails. Defaults to "Failed". */
  failedLabel?: string;
  /** How many seconds it waits. Defaults to 5. */
  delay?: number;
  /** Replaces the arrow. */
  icon?: Content;
  /** Sends. Runs once the wait is over, and is waited for. */
  onSend: () => unknown;
  /** Runs when it is taken back. */
  onUndo?: () => void;
  /** Runs when sending fails, after the button is back. */
  onError?: (error: unknown) => void;
  disabled?: boolean;
  class?: string;
};
