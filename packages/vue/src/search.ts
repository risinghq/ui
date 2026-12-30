// Written by scripts/vue-from-solid.ts from packages/solid/src/search.tsx.
// Change that file and run `bun run vue`.

// A search palette: a field-like trigger that opens a dialog over a ranked
// command list. Each command's value is the URL it opens. It opens on the
// trigger, Cmd/Ctrl-K, or "/" outside a text field.

import { isApple, onSearchKey, showKeys } from "@risinghq/ui/shortcut";

import "@risinghq/ui/theme/part.css";
import "@risinghq/ui/theme/button.css";
import "@risinghq/ui/theme/dialog.css";
import "@risinghq/ui/theme/search.css";
import { Command, type CommandData } from "./command.ts";
import { Magnifier } from "./icons.ts";
import { createSignal, h, onSettled, part } from "./part.ts";
import { Window } from "./window.ts";
import { useWords } from "./words.ts";

export type SearchProps = {
  /** The pages to find, as in Command. The value of each is the URL it opens. */
  items: CommandData;
  /** Shown while the search is empty. Defaults to `items`. */
  emptyItems?: CommandData;
  /** The trigger's text and the dialog's title. */
  label?: string;
  placeholder?: string;
  /** "field" shows the label and shortcut; "icon" a magnifier named by the label. */
  trigger?: "field" | "icon";
};

export const Search = part<SearchProps>(
  "Search",
  {
    props: ["items", "emptyItems", "label", "placeholder", "trigger"],
    booleans: [],
  },
  (props) => {
    const words = useWords();
    const [open, setOpen] = createSignal(false);
    const [onApple, setOnApple] = createSignal(false);
    const shortcut = () => showKeys("mod+k", onApple());
    const label = () => props.label ?? words.search;
    const isIcon = () => props.trigger === "icon";

    onSettled(() => {
      setOnApple(isApple());
      return onSearchKey(() => setOpen(true));
    });

    return () => [
      h(
        "button",
        {
          type: "button",
          class: "ui-search-open",
          "data-slot": "dialog-trigger",
          "data-trigger": isIcon() ? "icon" : undefined,
          "aria-haspopup": "dialog",
          "aria-keyshortcuts": shortcut().aria,
          "aria-label": isIcon() ? label() : undefined,
          "data-open": open() ? "" : undefined,
          "data-closed": open() ? undefined : "",
          onClick: () => setOpen(true),
        },
        [
          isIcon() ? h(Magnifier) : label(),
          !isIcon()
            ? h(
                "span",
                { "data-slot": "dialog-shortcut", "aria-hidden": "true" },
                [shortcut().label],
              )
            : null,
        ],
      ),
      h(
        Window,
        {
          isOpen: open(),
          behaviour: { onDismiss: () => setOpen(false) },
          class: "ui-search",
          "data-slot": "dialog-content",
          "aria-label": label(),
        },
        () => [
          h(Command, {
            items: props.items,
            emptyItems: props.emptyItems,
            label: label(),
            placeholder: props.placeholder,
            empty: words.noResults,
            autofocus: true,
            onAction: (value) => {
              setOpen(false);
              location.assign(value);
            },
          }),
        ],
      ),
    ];
  },
);
