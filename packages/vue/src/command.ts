// Written by scripts/vue-from-solid.ts from packages/solid/src/command.tsx.
// Change that file and run `bun run vue`.

// A list of commands that is always open, under a field that searches it.

import { runCommands } from "@risinghq/ui/command";
import { rank, type ListEntry } from "@risinghq/ui/match";
import { isApple } from "@risinghq/ui/shortcut";

import "@risinghq/ui/theme/part.css";
import "@risinghq/ui/theme/command.css";
import { useId } from "vue";

import type { Child } from "./component.ts";
import {
  createEffect,
  createSignal,
  elementRef,
  h,
  onSettled,
  part,
} from "./part.ts";
import { Rows } from "./rows.ts";
import { useWords } from "./words.ts";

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
  empty?: Child;
  /** Receives the value of the command that runs. */
  onAction?: (value: string) => void;
  /** Takes the focus as the page or the dialog around it opens. */
  autofocus?: boolean;
  class?: string;
};

export const Command = part<CommandProps>(
  "Command",
  {
    props: ["items", "emptyItems", "label", "placeholder", "empty", "onAction"],
    booleans: ["autofocus"],
  },
  (props) => {
    const words = useWords();
    const id = useId();
    const [query, setQuery] = createSignal("");
    const [onApple, setOnApple] = createSignal(false);
    const [input, setInput] = createSignal<HTMLInputElement>();
    const [list, setList] = createSignal<HTMLElement>();
    const entries = () =>
      query().trim()
        ? rank(props.items, query())
        : (props.emptyItems ?? props.items);

    onSettled(() => {
      setOnApple(isApple());
    });
    createEffect(
      () => ({ field: input(), rows: list() }),
      ({ field, rows }) =>
        field && rows
          ? runCommands(field, rows, {
              entries: () => props.items,
              search: (text) => setQuery(text),
              run: (value) => props.onAction?.(value),
            })
          : undefined,
    );

    return () =>
      h("div", { "data-slot": "command", class: props.class }, [
        h("input", {
          type: "text",
          role: "combobox",
          "data-slot": "command-input",
          "aria-label": props.label,
          "aria-expanded": "true",
          "aria-controls": `${id}-list`,
          "aria-autocomplete": "list",
          placeholder: props.placeholder ?? props.label,
          autocomplete: "off",
          spellcheck: "false",
          autofocus: props.autofocus,
          ref: elementRef(setInput),
        }),
        h(Rows, {
          id: `${id}-list`,
          entries: entries(),
          label: props.label,
          isApple: onApple(),
          empty: props.empty ?? words.noCommand,
          listRef: setList,
        }),
      ]);
  },
);
