// Written by scripts/svelte-from-solid.ts from packages/solid/src/command.tsx. Change that file and run `bun run svelte`.
import type { CommandData } from "@ui-sdk/svelte/command";

import type { Content } from "../content.ts";

export type CommandProps = {
  /** Commands, plain strings, groups and separators. */
  items: CommandData;
  /** Names the search field. */
  label: string;
  placeholder?: string;
  /** Shown when no command matches. */
  empty?: Content;
  onAction?: (value: string) => void;
  class?: string;
};
