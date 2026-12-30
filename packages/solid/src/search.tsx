// A search palette: a field-like trigger that opens a dialog over a ranked
// command list. Each command's value is the URL it opens. It opens on the
// trigger, Cmd/Ctrl-K, or "/" outside a text field.

import "@risinghq/ui/theme/part.css";
import "@risinghq/ui/theme/button.css";
import "@risinghq/ui/theme/command.css";
import "@risinghq/ui/theme/dialog.css";
import "@risinghq/ui/theme/search.css";
import {
  Command,
  CommandEmpty,
  CommandInput,
  CommandList,
  type CommandData,
} from "@ui-sdk/solid/command";
import {
  Dialog,
  DialogBackdrop,
  DialogContent,
  DialogShortcut,
  DialogTitle,
  DialogTrigger,
} from "@ui-sdk/solid/dialog";
import { Show, createSignal, onSettled } from "solid-js";

import { CommandRows } from "./command.tsx";
import { Magnifier } from "./icons.tsx";
import { useWords } from "./words.tsx";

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

export function Search(props: SearchProps) {
  const words = useWords();
  const [open, setOpen] = createSignal(false);
  const label = () => props.label ?? words.search;

  onSettled(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "/" || typing(event.target)) return;
      event.preventDefault();
      setOpen(true);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  });

  return (
    <Dialog open={open()} onOpenChange={(next) => setOpen(next)}>
      <Show
        when={props.trigger === "icon"}
        fallback={
          <DialogTrigger class="ui-search-open" shortcut="mod+k">
            {label()}
            <DialogShortcut />
          </DialogTrigger>
        }
      >
        <DialogTrigger
          class="ui-search-open"
          data-trigger="icon"
          shortcut="mod+k"
          aria-label={label()}
        >
          <Magnifier />
        </DialogTrigger>
      </Show>
      <DialogBackdrop />
      <DialogContent class="ui-search">
        <DialogTitle class="ui-visually-hidden">{label()}</DialogTitle>
        <Command
          items={props.items}
          emptyItems={props.emptyItems}
          onAction={(value) => {
            setOpen(false);
            location.assign(value);
          }}
        >
          <CommandInput
            aria-label={label()}
            placeholder={props.placeholder ?? label()}
          />
          <CommandEmpty>{words.noResults}</CommandEmpty>
          <CommandList>
            {(state) => <CommandRows items={state.items} />}
          </CommandList>
        </Command>
      </DialogContent>
    </Dialog>
  );
}
