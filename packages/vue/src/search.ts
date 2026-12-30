// A search palette: a field-like trigger that opens a dialog over a ranked
// command list. Each command's value is the URL it opens. It opens on the
// trigger, Cmd/Ctrl-K, or "/" outside a text field.

import "@risinghq/ui/theme/part.css";
import "@risinghq/ui/theme/button.css";
import "@risinghq/ui/theme/command.css";
import "@risinghq/ui/theme/dialog.css";
import "@risinghq/ui/theme/search.css";
import "@risinghq/ui/theme/overlay.css";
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
import { useWindow } from "./window.ts";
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

const typing = (target: EventTarget | null) =>
  target instanceof HTMLElement &&
  !!target.closest("input, textarea, select, [contenteditable]");

function isShortcut(event: KeyboardEvent) {
  const { key, ctrlKey, metaKey, shiftKey, altKey, target } = event;
  const isModified = ctrlKey || metaKey;
  if (altKey || (ctrlKey && metaKey)) return false;
  if (isModified) return !shiftKey && key.toLowerCase() === "k";
  // Some keyboards type "/" with Shift.
  return key === "/" && !typing(target);
}

/** The key this system uses. The server cannot know, and says Ctrl. */
function useModifier() {
  const isApple = shallowRef(false);
  onMounted(() => {
    isApple.value = /Mac|iPhone|iPad/.test(navigator.platform);
  });
  return isApple;
}

export const Search = stateful<SearchProps>("Search", (props) => {
  const words = useWords();
  const open = shallowRef(false);
  const isApple = useModifier();
  const renderWindow = useWindow(open, () => ({
    onDismiss: () => {
      open.value = false;
    },
  }));

  function onKey(event: KeyboardEvent) {
    if (event.defaultPrevented || !isShortcut(event)) return;
    event.preventDefault();
    open.value = true;
  }
  onMounted(() => document.addEventListener("keydown", onKey));
  onBeforeUnmount(() => document.removeEventListener("keydown", onKey));

  const renderTrigger = (attributes: object, content: Child[]) =>
    h(
      "button",
      {
        type: "button",
        class: "ui-search-open",
        "data-slot": "dialog-trigger",
        "aria-haspopup": "dialog",
        ...openState(open.value),
        "aria-keyshortcuts": isApple.value ? "Meta+K" : "Control+K",
        ...attributes,
        onClick: () => {
          open.value = true;
        },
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
          open.value = false;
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
              isApple.value ? "⌘K" : "Ctrl+K",
            ),
          ]);

    return [
      button,
      renderWindow(
        {
          class: "ui-search",
          "data-slot": "dialog-content",
          "aria-label": label,
        },
        () => renderCommand(label),
      ),
    ];
  };
});
