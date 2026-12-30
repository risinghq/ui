// Keyboard shortcuts, written as "mod+shift+k", where "mod" is Cmd on Apple's
// systems and Ctrl on others: how each system shows one, when a key press is
// one, and the keys that open a search.

const isTyping = (target: EventTarget | null) =>
  target instanceof HTMLElement &&
  !!target.closest("input, textarea, select, [contenteditable]");

/** Read in the browser: a server cannot know the reader's system. */
export const isApple = () => /Mac|iPhone|iPad/.test(navigator.platform);

const APPLE = {
  mod: { shown: "⌘", said: "Meta" },
  ctrl: { shown: "⌃", said: "Control" },
  alt: { shown: "⌥", said: "Alt" },
  shift: { shown: "⇧", said: "Shift" },
};
const OTHER = {
  mod: { shown: "Ctrl", said: "Control" },
  ctrl: { shown: "Ctrl", said: "Control" },
  alt: { shown: "Alt", said: "Alt" },
  shift: { shown: "Shift", said: "Shift" },
};

const nameKey = (key: string) => {
  const name = key.charAt(0).toUpperCase() + key.slice(1);
  return { shown: name, said: name };
};

export type ShownKeys = {
  /** For people to see. */
  label: string;
  /** For `aria-keyshortcuts`. */
  aria: string;
};

export function showKeys(keys: string, onApple: boolean): ShownKeys {
  const names: Record<string, { shown: string; said: string }> = onApple
    ? APPLE
    : OTHER;
  const parts = keys
    .toLowerCase()
    .split("+")
    .map((key) => names[key] ?? nameKey(key));
  return {
    label: parts.map(({ shown }) => shown).join(onApple ? "" : "+"),
    aria: parts.map(({ said }) => said).join("+"),
  };
}

export function isPressed(event: KeyboardEvent, keys: string): boolean {
  const parts = keys.toLowerCase().split("+");
  const key = parts.pop();
  const has = (name: string) => parts.includes(name);
  const wantsMeta = has("mod") && isApple();
  const wantsCtrl = has("ctrl") || (has("mod") && !isApple());

  // A key alone is a letter while the reader writes.
  if (!wantsMeta && !wantsCtrl && !has("alt") && isTyping(event.target))
    return false;
  return (
    event.key.toLowerCase() === key &&
    event.metaKey === wantsMeta &&
    event.ctrlKey === wantsCtrl &&
    event.altKey === has("alt") &&
    event.shiftKey === has("shift")
  );
}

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
