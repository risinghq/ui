// A search palette: a field-like trigger that opens a dialog over a ranked
// command list. Each command's value is the URL it opens. It opens on the
// trigger, Cmd/Ctrl-K, or "/" outside a text field.

import "@risinghq/ui/theme/components.css";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandGroupLabel,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  type CommandData,
  type CommandDataItem,
} from "@ui-sdk/solid/command";
import {
  Dialog,
  DialogBackdrop,
  DialogContent,
  DialogShortcut,
  DialogTitle,
  DialogTrigger,
} from "@ui-sdk/solid/dialog";
import { createSignal, For, onSettled } from "solid-js";

export type SearchProps = {
  /** Commands and groups; a command's value is the URL it opens. */
  items: CommandData;
  /** Shown while the search is empty. Defaults to `items`. */
  emptyItems?: CommandData;
  /** The trigger's text and the dialog's title. */
  label?: string;
  placeholder?: string;
};

function Commands(props: { items: CommandData }) {
  return (
    <For each={props.items}>
      {(entry) => {
        if (typeof entry !== "string" && "type" in entry) {
          if (entry.type === "separator") return <CommandSeparator />;
          return (
            <CommandGroup>
              <CommandGroupLabel>{entry.label}</CommandGroupLabel>
              <Commands items={entry.items} />
            </CommandGroup>
          );
        }
        const command: CommandDataItem =
          typeof entry === "string" ? { value: entry, label: entry } : entry;
        return (
          <CommandItem value={command.value} label={command.label}>
            {command.label}
          </CommandItem>
        );
      }}
    </For>
  );
}

const typing = (target: EventTarget | null) =>
  target instanceof HTMLElement &&
  !!target.closest("input, textarea, select, [contenteditable]");

export function Search(props: SearchProps) {
  const [open, setOpen] = createSignal(false);
  const label = () => props.label ?? "Search";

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
      <DialogTrigger class="search-open" shortcut="mod+k">
        {label()}
        <DialogShortcut />
      </DialogTrigger>
      <DialogBackdrop />
      <DialogContent class="search">
        <DialogTitle class="visually-hidden">{label()}</DialogTitle>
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
          <CommandEmpty>No results</CommandEmpty>
          <CommandList>
            {(state) => <Commands items={state.items} />}
          </CommandList>
        </Command>
      </DialogContent>
    </Dialog>
  );
}
