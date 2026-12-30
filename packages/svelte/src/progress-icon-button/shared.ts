// Written by scripts/svelte-from-solid.ts from packages/solid/src/progress-icon-button.tsx. Change that file and run `bun run svelte`.
import type { Content } from "../content.ts";

export type ProgressIconButtonProps = {
  /** Names the button, such as "Download". */
  label: string;
  /** The icon at rest, such as an `<Icon>`. */
  icon: Content;
  /** Read out while it works, such as "Downloading". */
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
  /** For work that cannot say how far it is. */
  indeterminate?: boolean;
  disabled?: boolean;
  class?: string;
};
