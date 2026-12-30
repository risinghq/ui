// Written by scripts/svelte-from-solid.ts from packages/solid/src/split-actions.tsx. Change that file and run `bun run svelte`.
import type { Snippet } from "svelte";

export type SplitActionsOption = {
  value: string;
  label: string;
  /** Draws an <svg>. */
  icon?: Snippet;
};

export type SplitAction = {
  label: string;
  /** Draws an <svg>, shown on a round ground. */
  icon: Snippet;
  /** The ground under the icon. Defaults to the accent. */
  color?: string;
  options: [SplitActionsOption, SplitActionsOption];
};

export type SplitActionsProps = {
  /** Names the group, such as "Move money". */
  label: string;
  actions: [SplitAction, SplitAction];
  /** Runs with the value of the choice that was pressed. */
  onSelect: (value: string) => void;
  /** Names the button that goes back. Defaults to "Back". */
  backLabel?: string;
  class?: string;
};
