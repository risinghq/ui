// A search palette: a field-like trigger that opens a dialog over a ranked
// command list. Each command's value is the URL it opens. It opens on the
// trigger, Cmd/Ctrl-K, or "/" outside a text field.

import "@risinghq/ui/theme/part.css";
import "@risinghq/ui/theme/button.css";
import "@risinghq/ui/theme/command.css";
import "@risinghq/ui/theme/dialog.css";
import "@risinghq/ui/theme/search.css";
import { CONTROL_K, onSearchKey, searchKey } from "@risinghq/ui/shortcut";
import {
  Command,
  CommandEmpty,
  CommandInput,
  CommandList,
  type CommandData,
} from "@ui-sdk/vue/command";
import { h, onBeforeUnmount, onMounted, shallowRef } from "vue";

import { listRows } from "./command.ts";
import { stateful, type Child } from "./component.ts";
import { Magnifier } from "./icons.ts";
import { openState } from "./state.ts";
import { Window } from "./window.ts";
import { useWords } from "./words.ts";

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

export const Search = stateful<SearchProps>("Search", (props) => {
  const words = useWords();
  const open = shallowRef(false);
  const shortcut = shallowRef(CONTROL_K);
  let stop: (() => void) | undefined;

  function setOpen(next: boolean) {
    open.value = next;
  }

  onMounted(() => {
    shortcut.value = searchKey();
    stop = onSearchKey(() => setOpen(true));
  });
  onBeforeUnmount(() => stop?.());

  const renderTrigger = (attributes: object, content: Child[]) =>
    h(
      "button",
      {
        type: "button",
        class: "ui-search-open",
        "data-slot": "dialog-trigger",
        "aria-haspopup": "dialog",
        ...openState(open.value),
        "aria-keyshortcuts": shortcut.value.aria,
        ...attributes,
        onClick: () => setOpen(true),
      },
      content,
    );

  const renderCommand = (label: string) => {
    const { items, emptyItems, placeholder } = props();
    return h(
      Command,
      {
        items,
        emptyItems,
        onAction: (value: string) => {
          setOpen(false);
          location.assign(value);
        },
      },
      () => [
        h(CommandInput, {
          "aria-label": label,
          autofocus: true,
          placeholder: placeholder ?? label,
        }),
        h(CommandEmpty, () => words.noResults),
        h(CommandList, null, listRows),
      ],
    );
  };

  return () => {
    const { label = words.search, trigger } = props();
    const button =
      trigger === "icon"
        ? renderTrigger({ "data-trigger": "icon", "aria-label": label }, [
            h(Magnifier),
          ])
        : renderTrigger({}, [
            label,
            h(
              "span",
              { "data-slot": "dialog-shortcut", "aria-hidden": "true" },
              shortcut.value.label,
            ),
          ]);

    return [
      button,
      h(
        Window,
        {
          isOpen: open.value,
          behaviour: { onDismiss: () => setOpen(false) },
          class: "ui-search",
          "data-slot": "dialog-content",
          "aria-label": label,
        },
        () => renderCommand(label),
      ),
    ];
  };
});
