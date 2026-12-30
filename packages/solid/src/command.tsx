// A command list from data: a search field over always-open commands, on
// @ui-sdk Command and painted by the theme's sheets.

import "@risinghq/ui/theme/part.css";
import "@risinghq/ui/theme/separator.css";
import "@risinghq/ui/theme/command.css";
import type { JSX } from "@solidjs/web";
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
} from "@ui-sdk/solid/command";
import { For, Show } from "solid-js";

import { useWords } from "./words.tsx";

/** Rows for commands, groups and separators, each command with its shortcut. */
export function CommandRows(props: { items: CommandData }) {
  return (
    <For each={props.items}>
      {(entry) => {
        if (typeof entry !== "string" && "type" in entry) {
          if (entry.type === "separator") return <CommandSeparator />;
          return (
            <CommandGroup>
              <Show when={entry.label}>
                <CommandGroupLabel>{entry.label}</CommandGroupLabel>
              </Show>
              <CommandRows items={entry.items} />
            </CommandGroup>
          );
        }
        const command: CommandDataItem =
          typeof entry === "string" ? { value: entry, label: entry } : entry;
        return (
          <CommandItem
            value={command.value}
            label={command.label}
            keywords={command.keywords}
            disabled={command.disabled}
            shortcut={command.shortcut}
          >
            <span>{command.label}</span>
            <Show when={command.shortcut}>
              <CommandShortcut />
            </Show>
          </CommandItem>
        );
      }}
    </For>
  );
}

export type CommandProps = {
  /** Commands, plain strings, groups and separators. */
  items: CommandData;
  /** Names the search field. */
  label: string;
  placeholder?: string;
  /** Shown when no command matches. */
  empty?: JSX.Element;
  onAction?: (value: string) => void;
  class?: string;
};

export function Command(props: CommandProps) {
  const words = useWords();
  return (
    <Base
      items={props.items}
      onAction={(value) => props.onAction?.(value)}
      class={props.class}
    >
      <CommandInput
        aria-label={props.label}
        placeholder={props.placeholder ?? props.label}
      />
      <CommandEmpty>{props.empty ?? words.noCommand}</CommandEmpty>
      <CommandList>
        {(state) => <CommandRows items={state.items} />}
      </CommandList>
    </Base>
  );
}
