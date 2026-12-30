// Written by scripts/svelte-from-solid.ts from packages/solid/src/progress-button.tsx. Change that file and run `bun run svelte`.

export type ProgressButtonProps = {
  /** What the button does, such as "Update". */
  label: string;
  /** While it works, such as "Updating". The letters both share stay put. */
  busyLabel: string;
  /** Read out when the work ends. Defaults to "Done". */
  doneLabel?: string;
  /** Read out when the work fails. Defaults to "Failed". */
  failedLabel?: string;
  /**
   * Starts the work. Call `report` with a percentage as it advances. The
   * button is busy until the promise settles.
   */
  action: (report: (percent: number) => void) => Promise<unknown>;
  /** Runs when the action fails, after the button is back. */
  onError?: (error: unknown) => void;
  /** For work that cannot say how far it is: no number, and a moving bar. */
  indeterminate?: boolean;
  /** Where the button sits along the bar it opens into. Defaults to center. */
  align?: "start" | "center" | "end";
  disabled?: boolean;
  class?: string;
};
