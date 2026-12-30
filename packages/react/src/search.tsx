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
} from "@ui-sdk/react/command";
import { useEffect, useState, useSyncExternalStore } from "react";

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

const neverChanges = () => () => {};

export function Search(props: SearchProps) {
  const words = useWords();
  const {
    items,
    emptyItems,
    label = words.search,
    placeholder,
    trigger = "field",
  } = props;
  const [open, setOpen] = useState(false);
  const shortcut = useSyncExternalStore(
    neverChanges,
    searchKey,
    () => CONTROL_K,
  );
  const isIcon = trigger === "icon";

  useEffect(() => onSearchKey(() => setOpen(true)), []);

  return (
    <>
      <button
        type="button"
        className="ui-search-open"
        data-slot="dialog-trigger"
        data-trigger={isIcon ? "icon" : undefined}
        aria-haspopup="dialog"
        aria-keyshortcuts={shortcut.aria}
        aria-label={isIcon ? label : undefined}
        data-open={open ? "" : undefined}
        data-closed={open ? undefined : ""}
        onClick={() => setOpen(true)}
      >
        {isIcon ? <Magnifier /> : label}
        {!isIcon && (
          <span data-slot="dialog-shortcut" aria-hidden="true">
            {shortcut.label}
          </span>
        )}
      </button>
      <Window
        isOpen={open}
        behaviour={{ onDismiss: () => setOpen(false) }}
        className="ui-search"
        data-slot="dialog-content"
        aria-label={label}
      >
        <Command
          items={items}
          emptyItems={emptyItems}
          onAction={(value) => {
            setOpen(false);
            location.assign(value);
          }}
        >
          <CommandInput
            autoFocus
            aria-label={label}
            placeholder={placeholder ?? label}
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
