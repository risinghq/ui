// A search palette: a field-like trigger that opens a dialog over a ranked
// command list. Each command's value is the URL it opens. It opens on the
// trigger, Cmd/Ctrl-K, or "/" outside a text field.

import "@risinghq/ui/theme/part.css";
import "@risinghq/ui/theme/button.css";
import "@risinghq/ui/theme/dialog.css";
import "@risinghq/ui/theme/search.css";
import { onSearchKey, showKeys } from "@risinghq/ui/shortcut";
import { useEffect, useReducer } from "react";

import { Command, type CommandData } from "./command.tsx";
import { Magnifier } from "./icons.tsx";
import { useOnApple } from "./on-apple.ts";
import { replace } from "./own.ts";
import { Window } from "./window.tsx";
import { useWords } from "./words.tsx";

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

export function Search(props: SearchProps) {
  const words = useWords();
  const {
    items,
    emptyItems,
    label = words.search,
    placeholder,
    trigger = "field",
  } = props;
  const [open, setOpen] = useReducer(replace<boolean>, false);
  const shortcut = showKeys("mod+k", useOnApple());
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
          label={label}
          placeholder={placeholder}
          empty={words.noResults}
          autoFocus
          onAction={(value) => {
            setOpen(false);
            location.assign(value);
          }}
        />
      </Window>
    </>
  );
}
