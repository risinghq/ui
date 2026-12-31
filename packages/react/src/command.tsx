// A list of commands that is always open, under a field that searches it.

import "@risinghq/ui/theme/part.css";
import "@risinghq/ui/theme/command.css";
import { runCommands } from "@risinghq/ui/command";
import { rank, type ListEntry } from "@risinghq/ui/match";
import {
  useEffect,
  useEffectEvent,
  useId,
  useReducer,
  useRef,
  type ReactNode,
} from "react";

import { useOnApple } from "./on-apple.ts";
import { replace } from "./own.ts";
import { Rows } from "./rows.tsx";
import { useWords } from "./words.tsx";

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
  empty?: ReactNode;
  /** Receives the value of the command that runs. */
  onAction?: (value: string) => void;
  /** Takes the focus as the page or the dialog around it opens. */
  autoFocus?: boolean;
  className?: string;
};

export function Command({
  items,
  emptyItems = items,
  label,
  placeholder = label,
  empty,
  onAction,
  autoFocus,
  className,
}: CommandProps) {
  const words = useWords();
  const id = useId();
  const onApple = useOnApple();
  const input = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useReducer(replace<string>, "");

  const latest = useEffectEvent(() => ({ items, onAction }));
  useEffect(
    () =>
      runCommands(input.current!, list.current!, {
        entries: () => latest().items,
        search: setQuery,
        run: (value) => latest().onAction?.(value),
      }),
    [],
  );

  // React keeps autoFocus to itself, and the dialog looks for the attribute.
  return (
    <div data-slot="command" className={className}>
      <input
        type="text"
        role="combobox"
        data-slot="command-input"
        data-autofocus={autoFocus ? "" : undefined}
        aria-label={label}
        aria-expanded="true"
        aria-controls={`${id}-list`}
        aria-autocomplete="list"
        placeholder={placeholder}
        autoComplete="off"
        spellCheck={false}
        autoFocus={autoFocus}
        ref={input}
      />
      <Rows
        id={`${id}-list`}
        entries={query.trim() ? rank(items, query) : emptyItems}
        label={label}
        isApple={onApple}
        empty={empty ?? words.noCommand}
        listRef={list}
      />
    </div>
  );
}
