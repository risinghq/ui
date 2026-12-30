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
} from "@ui-sdk/react/command";
import type { ReactNode } from "react";

import { entryKeys } from "./list-keys.ts";
import { useWords } from "./words.tsx";

/** Rows for commands, groups and separators, each command with its shortcut. */
export function CommandRows({ items }: { items: CommandData }) {
  const keys = entryKeys(items);
  return items.map((entry, index) => {
    if (typeof entry !== "string" && "type" in entry) {
      if (entry.type === "separator")
        return <CommandSeparator key={keys[index]} />;
      return (
        <CommandGroup key={keys[index]}>
          {entry.label ? (
            <CommandGroupLabel>{entry.label}</CommandGroupLabel>
          ) : null}
          <CommandRows items={entry.items} />
        </CommandGroup>
      );
    }
    const command: CommandDataItem =
      typeof entry === "string" ? { value: entry, label: entry } : entry;
    return (
      <CommandItem
        key={command.value}
        value={command.value}
        label={command.label}
        keywords={command.keywords}
        disabled={command.disabled}
        shortcut={command.shortcut}
      >
        <span>{command.label}</span>
        {command.shortcut ? <CommandShortcut /> : null}
      </CommandItem>
    );
  });
}

export type CommandProps = {
  /** Commands, plain strings, groups and separators. */
  items: CommandData;
  /** Names the search field. */
  label: string;
  placeholder?: string;
  /** Shown when no command matches. */
  empty?: ReactNode;
  onAction?: (value: string) => void;
  className?: string;
};

export function Command({
  items,
  label,
  placeholder,
  empty,
  onAction,
  className,
}: CommandProps) {
  const words = useWords();
  return (
    <Base
      items={items}
      onAction={(value) => onAction?.(value)}
      className={className}
    >
      <CommandInput aria-label={label} placeholder={placeholder ?? label} />
      <CommandEmpty>{empty ?? words.noCommand}</CommandEmpty>
      <CommandList>
        {(state) => <CommandRows items={state.items} />}
      </CommandList>
    </Base>
  );
}
