// A menu of commands under a button, on the native popover: the keys that move
// through it, the pointer that highlights and the press that picks. The focused
// item is the highlighted one.

import { toOption, type Option, type OptionSeparator } from "./options.ts";
import { pressPopup, type PressPopup } from "./popup.ts";
import { rovingTarget } from "./roving.ts";

export type MenuItem = Option & {
  /** Keys shown at its end. The page that names them listens for them. */
  shortcut?: string;
  destructive?: boolean;
};

export type MenuGroup = {
  type: "group";
  label: string;
  items: readonly (MenuItem | string)[];
};

export type MenuEntry = MenuItem | string | MenuGroup | OptionSeparator;

export const toItem = (item: MenuItem | string): MenuItem => toOption(item);

/** Letters typed closer together than this many ms are one word. */
const WORD_PAUSE = 500;

const ITEM = "[role='menuitem']";

/** Reads what is typed as the start of an item's text. */
function typeahead() {
  let word = "";
  let last = -Infinity;

  return {
    isTyping: () => word !== "" && performance.now() - last < WORD_PAUSE,
    find(letter: string, items: HTMLElement[], from: number) {
      const now = performance.now();
      word = now - last < WORD_PAUSE ? word + letter : letter;
      last = now;

      // One letter again and again steps through the items it starts.
      const isRepeated = [...word].every((other) => other === word[0]);
      const start = isRepeated ? word[0]! : word;
      const first = isRepeated ? from + 1 : Math.max(from, 0);
      const inOrder = [...items.slice(first), ...items.slice(0, first)];
      return inOrder.find((item) =>
        item.textContent!.trim().toLowerCase().startsWith(start),
      );
    },
  };
}

export type MenuReports = {
  change: (open: boolean) => void;
  /** Runs after the menu has closed, so what it opens can take the focus. */
  pick: (value: string) => void;
};

/**
 * Runs `popup`, whose items have role="menuitem" and their value in
 * `data-value`, under `trigger`, which names it in `popovertarget`.
 */
export function pressMenu(
  trigger: HTMLElement,
  popup: HTMLElement,
  reports: MenuReports,
): PressPopup {
  const running = pressPopup(trigger, popup, reports.change);
  const events = new AbortController();
  const { signal } = events;
  const typed = typeahead();
  let entry: "first" | "last" | undefined;

  const enabled = () =>
    [...popup.querySelectorAll<HTMLElement>(ITEM)].filter(
      (item) => !item.matches(":disabled"),
    );

  const itemAt = (event: Event) =>
    (event.target as Element).closest<HTMLElement>(ITEM);

  function openFromKeyboard(event: KeyboardEvent) {
    if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
    event.preventDefault();
    entry = event.key === "ArrowDown" ? "first" : "last";
    popup.togglePopover(true);
  }

  function enter(event: ToggleEvent) {
    if (event.target !== popup) return;
    const items = enabled();
    if (event.newState === "open" && entry)
      items.at(entry === "first" ? 0 : -1)?.focus();
    entry = undefined;
  }

  function targetOf(event: KeyboardEvent, items: HTMLElement[]) {
    if (event.target !== popup) return rovingTarget(event, items, "vertical");
    if (event.key === "ArrowDown" || event.key === "Home") return items[0];
    if (event.key === "ArrowUp" || event.key === "End") return items.at(-1);
    return undefined;
  }

  function press(event: KeyboardEvent) {
    const { key, ctrlKey, metaKey, altKey } = event;
    if (key === "Tab") {
      // The focus goes back to the trigger, and the Tab moves on from there.
      popup.hidePopover();
      return;
    }

    const items = enabled();
    const isLetter = key.length === 1 && !ctrlKey && !metaKey && !altKey;
    // A space picks the item, unless it is inside a word.
    const isTyped = isLetter && (key !== " " || typed.isTyping());
    const from = items.indexOf(event.target as HTMLElement);
    const target = isTyped
      ? typed.find(key.toLowerCase(), items, from)
      : targetOf(event, items);

    if (isTyped || target) event.preventDefault();
    target?.focus();
  }

  function highlight(event: PointerEvent) {
    if (event.pointerType === "touch") return;
    const item = itemAt(event);
    if (item && item !== document.activeElement)
      item.focus({ preventScroll: true });
  }

  function pick(event: Event) {
    const value = itemAt(event)?.dataset.value;
    if (value === undefined) return;
    popup.hidePopover();
    reports.pick(value);
  }

  trigger.addEventListener("keydown", openFromKeyboard, { signal });
  trigger.addEventListener(
    "click",
    // A press of Enter or Space is a click with no pointer behind it.
    ({ detail }) => {
      if (detail === 0) entry = "first";
    },
    { signal },
  );
  popup.addEventListener("toggle", enter, { signal });
  popup.addEventListener("keydown", press, { signal });
  popup.addEventListener("pointermove", highlight, { signal });
  popup.addEventListener(
    "pointerleave",
    () => {
      if (popup.contains(document.activeElement))
        popup.focus({ preventScroll: true });
    },
    { signal },
  );
  popup.addEventListener("click", pick, { signal });

  return {
    sync: running.sync,
    stop() {
      running.stop();
      events.abort();
    },
  };
}
