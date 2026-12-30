// A command list from data: a search field over always-open commands, on
// @ui-sdk Command and painted by the theme's sheets.

import "@risinghq/ui/theme/part.css";
import "@risinghq/ui/theme/separator.css";
import "@risinghq/ui/theme/command.css";
import {
  Command as Base,
  CommandEmpty,
  CommandGroup,
  CommandGroupLabel,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
  type CommandData,
  type CommandDataItem,
} from "@ui-sdk/vue/command";
import { h, type VNode } from "vue";

import { component, type Child } from "./component.ts";
import { entryKeys } from "./list-keys.ts";
import { useWords } from "./words.ts";

/** Rows for commands, groups and separators, each command with its shortcut. */
export function commandRows(items: CommandData): VNode[] {
  const keys = entryKeys(items);
  return items.map((entry, index) => {
    if (typeof entry !== "string" && "type" in entry) {
      if (entry.type === "separator")
        return h(CommandSeparator, { key: keys[index] });
      return h(CommandGroup, { key: keys[index] }, () => [
        entry.label ? h(CommandGroupLabel, () => entry.label) : null,
        ...commandRows(entry.items),
      ]);
    }
    const command: CommandDataItem =
      typeof entry === "string" ? { value: entry, label: entry } : entry;
    return h(
      CommandItem,
      {
        key: command.value,
        value: command.value,
        label: command.label,
        keywords: command.keywords,
        disabled: command.disabled,
        shortcut: command.shortcut,
      },
      () => [
        h("span", command.label),
        command.shortcut ? h(CommandShortcut) : null,
      ],
    );
  });
}

/** The same rows as a component, for a list a caller composes. */
export const CommandRows = component<{ items: CommandData }>(({ items }) =>
  commandRows(items),
);

/** The list's default slot, which renders the matching rows. */
export const listRows = {
  default: ({ state }: { state: { items: CommandData } }) =>
    commandRows(state.items),
};

export type CommandProps = {
  /** Commands, plain strings, groups and separators. */
  items: CommandData;
  /** Names the search field. */
  label: string;
  placeholder?: string;
  /** Shown when no command matches. */
  empty?: Child;
  onAction?: (value: string) => void;
  class?: unknown;
};

export const Command = component<CommandProps>(
  ({ label, placeholder, empty, ...options }) =>
    h(Base, options, () => [
      h(CommandInput, {
        "aria-label": label,
        placeholder: placeholder ?? label,
      }),
      h(CommandEmpty, () => [empty ?? useWords().noCommand]),
      h(CommandList, null, listRows),
    ]),
);
