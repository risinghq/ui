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
} from "@ui-sdk/solid/command";
import { Show, createSignal, onSettled } from "solid-js";

import { CommandRows } from "./command.tsx";
import { Magnifier } from "./icons.tsx";
import { Window } from "./window.tsx";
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

export function Search(props: SearchProps) {
  const words = useWords();
  const [open, setOpen] = createSignal(false);
  const [shortcut, setShortcut] = createSignal(CONTROL_K);
  const label = () => props.label ?? words.search;
  const isIcon = () => props.trigger === "icon";

  onSettled(() => {
    setShortcut(searchKey());
    return onSearchKey(() => setOpen(true));
  });

  return (
    <>
      <button
        type="button"
        class="ui-search-open"
        data-slot="dialog-trigger"
        data-trigger={isIcon() ? "icon" : undefined}
        aria-haspopup="dialog"
        aria-keyshortcuts={shortcut().aria}
        aria-label={isIcon() ? label() : undefined}
        data-open={open() ? "" : undefined}
        data-closed={open() ? undefined : ""}
        onClick={() => setOpen(true)}
      >
        <Show when={isIcon()} fallback={label()}>
          <Magnifier />
        </Show>
        <Show when={!isIcon()}>
          <span data-slot="dialog-shortcut" aria-hidden="true">
            {shortcut().label}
          </span>
        </Show>
      </button>
      <Window
        isOpen={open()}
        behaviour={{ onDismiss: () => setOpen(false) }}
        class="ui-search"
        data-slot="dialog-content"
        aria-label={label()}
      >
        <Command
          items={props.items}
          emptyItems={props.emptyItems}
          onAction={(value) => {
            setOpen(false);
            location.assign(value);
          }}
        >
          <CommandInput
            autofocus
            aria-label={label()}
            placeholder={props.placeholder ?? label()}
          />
          <CommandEmpty>{words.noResults}</CommandEmpty>
          <CommandList>
            {(state) => <CommandRows items={state.items} />}
          </CommandList>
        </Command>
      </Window>
    </>
  );
}
