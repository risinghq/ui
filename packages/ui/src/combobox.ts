// A text input that filters a list in a popover and keeps one of its options.
// The input holds the label of the picked option, and any other text goes when
// the reader leaves.

import { onForm } from "./held.ts";
import { runListbox } from "./listbox.ts";
import { fold } from "./match.ts";
import { place } from "./popup.ts";

export type ComboboxParts = {
  input: HTMLInputElement;
  trigger: HTMLButtonElement;
  popup: HTMLElement;
  list: HTMLElement;
};

export type ComboboxReports = {
  search: (query: string) => void;
  pick: (value: string | null) => void;
  /** Its form goes back to its first values. */
  reset: () => void;
  /** The label of the option its owner holds, or "" for none. */
  label: () => string;
};

export function runCombobox(
  { input, trigger, popup, list }: ComboboxParts,
  { search, pick, reset, label }: ComboboxReports,
): () => void {
  const events = new AbortController();
  const { signal } = events;
  let isTyped = false;
  /** Where the highlight starts when no option is picked. */
  let entry: "none" | "first" | "last" = "none";

  const isOpen = () => popup.matches(":popover-open");

  function start(options: HTMLElement[]) {
    if (!isOpen()) return undefined;
    if (isTyped) return options[0];
    const picked = options.find((option) => option.ariaSelected === "true");
    if (picked || entry === "none") return picked;
    return options.at(entry === "first" ? 0 : -1);
  }

  const listbox = runListbox(input, list, {
    start,
    pick: (option) => void choose(option.dataset.value!),
  });

  function open() {
    if (isOpen() || input.disabled) return;
    popup.showPopover();
    place(input, popup);
    input.ariaExpanded = "true";
    trigger.dataset.open = "";
    listbox.restart();
  }

  function close() {
    if (!isOpen()) return;
    popup.hidePopover();
    input.ariaExpanded = "false";
    delete trigger.dataset.open;
    listbox.restart();
  }

  function browse(from: typeof entry) {
    if (isOpen()) return;
    entry = from;
    isTyped = false;
    search("");
    open();
  }

  async function choose(value: string | null) {
    close();
    isTyped = false;
    pick(value);
    // The owner's update runs first, and may refuse.
    await Promise.resolve();
    input.value = label();
    input.dispatchEvent(new Event("change", { bubbles: true }));
  }

  /** Text the reader leaves behind: an option's own name picks it. */
  function settle() {
    const text = input.value;
    const named = listbox
      .options()
      .find((option) => fold(option.textContent!) === fold(text));
    close();
    if (text === label()) return;
    if (named) return void choose(named.dataset.value!);
    if (!text.trim()) return void choose(null);
    input.value = label();
  }

  function type() {
    isTyped = true;
    search(input.value);
    open();
    listbox.restart();
  }

  function enter(event: KeyboardEvent) {
    if (!isOpen()) return;
    event.preventDefault();
    const option = listbox.active();
    if (option) void choose(option.dataset.value!);
    else if (!isTyped) close();
  }

  function escape(event: KeyboardEvent) {
    if (!isOpen()) return;
    // Or the dialog around it would close too.
    event.preventDefault();
    close();
  }

  function press(event: KeyboardEvent) {
    if (event.isComposing) return;
    switch (event.key) {
      case "ArrowDown":
      case "ArrowUp":
        if (isOpen()) return listbox.step(event);
        event.preventDefault();
        return browse(event.key === "ArrowDown" ? "first" : "last");
      case "Enter":
        return enter(event);
      case "Escape":
        return escape(event);
    }
  }

  function toggle() {
    input.focus();
    if (isOpen()) close();
    else browse("none");
  }

  function restore() {
    reset();
    // The form puts the first text back after this event.
    setTimeout(() => {
      input.value = label();
    });
  }

  input.addEventListener("input", type, { signal });
  input.addEventListener("keydown", press, { signal });
  input.addEventListener("click", () => browse("none"), { signal });
  input.addEventListener("blur", settle, { signal });
  // A press on the button or the panel leaves the focus in the input.
  for (const part of [trigger, popup])
    part.addEventListener("mousedown", (event) => event.preventDefault(), {
      signal,
    });
  trigger.addEventListener("click", toggle, { signal });
  const stopForm = onForm(input, ["reset"], restore);

  return () => {
    stopForm();
    events.abort();
    close();
    listbox.stop();
  };
}
