// The keys that open a search: Cmd-K on Apple's systems, Ctrl-K on others, and
// "/" outside a text field.

const isTyping = (target: EventTarget | null) =>
  target instanceof HTMLElement &&
  !!target.closest("input, textarea, select, [contenteditable]");

function isSearchKey(event: KeyboardEvent) {
  const { key, ctrlKey, metaKey, shiftKey, altKey, target } = event;
  const isModified = ctrlKey || metaKey;
  if (altKey || (ctrlKey && metaKey)) return false;
  if (isModified) return !shiftKey && key.toLowerCase() === "k";
  // Some keyboards type "/" with Shift.
  return key === "/" && !isTyping(target);
}

/** Calls `open` on a search key, unless the page has used it already. */
export function onSearchKey(open: () => void): () => void {
  const events = new AbortController();

  function press(event: KeyboardEvent) {
    if (event.defaultPrevented || !isSearchKey(event)) return;
    event.preventDefault();
    open();
  }
  document.addEventListener("keydown", press, { signal: events.signal });

  return () => events.abort();
}

export type SearchKey = { label: string; aria: string };

/** What a server says, which cannot know the reader's system. */
export const CONTROL_K: SearchKey = { label: "Ctrl+K", aria: "Control+K" };
const COMMAND_K: SearchKey = { label: "⌘K", aria: "Meta+K" };

/** The shortcut this system uses, read in the browser. */
export const searchKey = (): SearchKey =>
  /Mac|iPhone|iPad/.test(navigator.platform) ? COMMAND_K : CONTROL_K;
