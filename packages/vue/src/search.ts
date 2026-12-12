// A search palette: a field-like trigger that opens a dialog over a ranked
// command list. Each command's value is the URL it opens. It opens on the
// trigger, Cmd/Ctrl-K, or "/" outside a text field.

import "@risinghq/ui/theme/components.css";
import {
  Command,
  CommandEmpty,
  CommandInput,
  CommandList,
  type CommandData,
} from "@ui-sdk/vue/command";
import {
  Dialog,
  DialogBackdrop,
  DialogContent,
  DialogShortcut,
  DialogTitle,
  DialogTrigger,
} from "@ui-sdk/vue/dialog";
import { h, onBeforeUnmount, onMounted, ref } from "vue";

import { listRows } from "./command.ts";
import { stateful } from "./component.ts";

export type SearchProps = {
  /** Commands and groups; a command's value is the URL it opens. */
  items: CommandData;
  /** Shown while the search is empty. Defaults to `items`. */
  emptyItems?: CommandData;
  /** The trigger's text and the dialog's title. */
  label?: string;
  placeholder?: string;
};

const typing = (target: EventTarget | null) =>
  target instanceof HTMLElement &&
  !!target.closest("input, textarea, select, [contenteditable]");

export const Search = stateful<SearchProps>("Search", (props) => {
  const open = ref(false);
  const onKey = (event: KeyboardEvent) => {
    if (event.key !== "/" || typing(event.target)) return;
    event.preventDefault();
    open.value = true;
  };
  onMounted(() => document.addEventListener("keydown", onKey));
  onBeforeUnmount(() => document.removeEventListener("keydown", onKey));

  return () => {
    const { items, emptyItems, label = "Search", placeholder } = props();
    return h(
      Dialog,
      {
        open: open.value,
        onOpenChange: (next: boolean) => {
          open.value = next;
        },
      },
      () => [
        h(DialogTrigger, { class: "search-open", shortcut: "mod+k" }, () => [
          label,
          h(DialogShortcut),
        ]),
        h(DialogBackdrop),
        h(DialogContent, { class: "search" }, () => [
          h(DialogTitle, { class: "visually-hidden" }, () => label),
          h(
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
                placeholder: placeholder ?? label,
              }),
              h(CommandEmpty, () => "No results"),
              h(CommandList, null, listRows),
            ],
          ),
        ]),
      ],
    );
  };
});
