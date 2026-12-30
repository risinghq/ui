// Written by scripts/svelte-from-solid.ts from packages/solid/src/title-bar.tsx. Change that file and run `bun run svelte`.
import type { Snippet } from "svelte";

export type TitleBarAction = {
  value: string;
  /** Names the button, which shows only its icon. */
  label: string;
  /** Draws an <svg>. */
  icon: Snippet;
};

export type TitleBarProps = {
  title: string;
  /** A second line under the title. */
  detail?: string;
  /** Draws the picture before the title, such as an <img>. */
  picture?: Snippet;
  /** Up to three. */
  actions: TitleBarAction[];
  /** Runs with the value of the action that was pressed. */
  onSelect: (value: string) => void;
  /** Shows a way back at the start, and runs when it is pressed. */
  onBack?: () => void;
  backLabel?: string;
  /** Names the button that shows and hides the actions. */
  moreLabel?: string;
  class?: string;
};
