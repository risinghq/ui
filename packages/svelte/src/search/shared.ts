// Written by scripts/svelte-from-solid.ts from packages/solid/src/search.tsx. Change that file and run `bun run svelte`.
import type { CommandData } from "@ui-sdk/svelte/command";

export type SearchProps = {
  /** Commands and groups; a command's value is the URL it opens. */
  items: CommandData;
  /** Shown while the search is empty. Defaults to `items`. */
  emptyItems?: CommandData;
  /** The trigger's text and the dialog's title. */
  label?: string;
  placeholder?: string;
  /** "field" shows the label and shortcut; "icon" a magnifier named by the label. */
  trigger?: "field" | "icon";
};

export const typing = (target: EventTarget | null) =>
  target instanceof HTMLElement &&
  !!target.closest("input, textarea, select, [contenteditable]");
