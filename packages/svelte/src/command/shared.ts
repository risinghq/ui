// Written by scripts/svelte-from-solid.ts from packages/solid/src/command.tsx. Change that file and run `bun run svelte`.
import type { ListEntry } from "@risinghq/ui/match";

import type { Content } from "../content.ts";

/** What a command list, a search and a docs page take. */
export type CommandData = readonly ListEntry[];

export type CommandProps = {
  /** Strings, commands, groups (`{ type: "group", label, items }`) and separators (`{ type: "separator" }`). A command's `keywords` find it too, and its `shortcut`, such as "mod+k", runs it from anywhere on the page. */
  items: CommandData;
  /** Shown while the field is empty. Defaults to `items`. */
  emptyItems?: CommandData;
  /** Names the search field. */
  label: string;
  placeholder?: string;
  /** Shown when no command matches. */
  empty?: Content;
  /** Receives the value of the command that runs. */
  onAction?: (value: string) => void;
  /** Takes the focus as the page or the dialog around it opens. */
  autofocus?: boolean;
  class?: string;
};
