// Written by scripts/svelte-from-solid.ts from packages/solid/src/confirm-button.tsx. Change that file and run `bun run svelte`.
import type { Content } from "../content.ts";

export type ConfirmOption = {
  value: string;
  label: string;
  /** A small picture before the label, such as a card's logo. */
  icon?: Content;
};

export type ConfirmButtonProps = {
  /** What the button does, such as "Buy". */
  label: string;
  /** What to choose from. A single one is shown as it is, with no list. */
  options: ConfirmOption[];
  value?: string;
  /** Chosen at first. Defaults to the first option. */
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** Names the list for a screen reader, such as "Pay with". */
  choiceLabel: string;
  /** What confirms, such as "Pay". */
  confirmLabel: string;
  /** Read out while it works. Defaults to "Working". */
  busyLabel?: string;
  /** Shown and read out at the end. Defaults to "Done". */
  doneLabel?: string;
  /** Read out when the work fails. Defaults to "Failed". */
  failedLabel?: string;
  /** Starts the work. The button is busy until the promise settles. */
  action: (value: string) => Promise<unknown>;
  /** Runs when the action fails, after the choice is back. */
  onError?: (error: unknown) => void;
  /** The edge that stays where it is. Defaults to center. */
  align?: "start" | "center" | "end";
  disabled?: boolean;
  class?: string;
};
