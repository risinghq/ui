// Written by scripts/svelte-from-solid.ts from packages/solid/src/done-button.tsx. Change that file and run `bun run svelte`.

export type DoneButtonProps = {
  done?: boolean;
  /** What it is at the start. Defaults to false. */
  defaultDone?: boolean;
  onDoneChange?: (done: boolean) => void;
  /** At rest. Defaults to "Mark as done". */
  label?: string;
  /** Once marked, and read out then. Defaults to "Done". */
  doneLabel?: string;
  /** On the button that goes back. Defaults to "Undo". */
  undoLabel?: string;
  /** Read out after an undo. Defaults to "Not done". */
  undoneLabel?: string;
  disabled?: boolean;
  class?: string;
};
