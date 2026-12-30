// A list of commands that is always open under a search field: the keys that
// move through it and run the highlighted command, and each command's shortcut.

import { runListbox } from "./listbox.ts";
import { itemsOf, type ListEntry } from "./match.ts";
import { isPressed } from "./shortcut.ts";

export type CommandReports = {
  /** Every command, for its shortcut. */
  entries: () => readonly ListEntry[];
  search: (query: string) => void;
  run: (value: string) => void;
};

export function runCommands(
  input: HTMLInputElement,
  list: HTMLElement,
  { entries, search, run }: CommandReports,
): () => void {
  const events = new AbortController();
  const { signal } = events;
  const listbox = runListbox(input, list, {
    start: (options) => options[0],
    pick: (option) => run(option.dataset.value!),
  });

  function changeQuery() {
    search(input.value);
    listbox.restart();
  }

  function press(event: KeyboardEvent) {
    if (event.isComposing) return;
    switch (event.key) {
      case "ArrowDown":
      case "ArrowUp":
        return listbox.step(event);
      case "Enter":
        event.preventDefault();
        return listbox.active()?.click();
      case "Escape":
        // An empty field leaves the key to the window around it.
        if (!input.value) return;
        event.preventDefault();
        input.value = "";
        return changeQuery();
    }
  }

  function pressShortcut(event: KeyboardEvent) {
    if (event.defaultPrevented || event.repeat) return;
    const item = itemsOf(entries()).find(
      ({ shortcut, disabled }) =>
        shortcut && !disabled && isPressed(event, shortcut),
    );
    if (!item) return;
    event.preventDefault();
    run(item.value);
  }

  input.addEventListener("input", changeQuery, { signal });
  input.addEventListener("keydown", press, { signal });
  document.addEventListener("keydown", pressShortcut, { signal });
  // What was typed before this ran.
  if (input.value) changeQuery();

  return () => {
    events.abort();
    listbox.stop();
  };
}
