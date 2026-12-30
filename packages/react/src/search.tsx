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
} from "@ui-sdk/react/command";
import {
  Dialog,
  DialogBackdrop,
  DialogContent,
  DialogShortcut,
  DialogTitle,
  DialogTrigger,
} from "@ui-sdk/react/dialog";
import { useEffect, useState } from "react";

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
  const {
    items,
    emptyItems,
    label = words.search,
    placeholder,
    trigger = "field",
  } = props;
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "/" || typing(event.target)) return;
      event.preventDefault();
      setOpen(true);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  return (
    <Dialog open={open} onOpenChange={(next) => setOpen(next)}>
      {trigger === "icon" ? (
        <DialogTrigger
          className="ui-search-open"
          data-trigger="icon"
          shortcut="mod+k"
          aria-label={label}
        >
          <Magnifier />
        </DialogTrigger>
      ) : (
        <DialogTrigger className="ui-search-open" shortcut="mod+k">
          {label}
          <DialogShortcut />
        </DialogTrigger>
      )}
      <DialogBackdrop />
      <DialogContent className="ui-search">
        <DialogTitle className="ui-visually-hidden">{label}</DialogTitle>
        <Command
          items={items}
          emptyItems={emptyItems}
          onAction={(value) => {
            setOpen(false);
            location.assign(value);
          }}
        >
          <CommandInput aria-label={label} placeholder={placeholder ?? label} />
          <CommandEmpty>{words.noResults}</CommandEmpty>
          <CommandList>
            {(state) => <CommandRows items={state.items} />}
          </CommandList>
        </Command>
      </DialogContent>
    </Dialog>
  );
}
