// A menu that belongs to one button and opens beside it or over it: what the
// focus, the keys and the presses do. The part that uses it draws the opening,
// from data-open on the root.

export type PopMenuParts = {
  /** The button. It gets aria-expanded. */
  trigger: HTMLElement;
  /** The role="menu", inert while closed. */
  menu: HTMLElement;
  /** Selects its items. They are read each time, since they may change. */
  item: string;
  /** The open menu lies over the button, which is then out of reach. */
  isOver?: boolean;
  /** Before it opens. */
  onOpen?: () => void;
  onClose?: () => void;
  /** An item was pressed. The menu closes after it. */
  onPick: (item: HTMLElement) => void;
};

/** The room an open menu keeps to the screen's edges. */
const SCREEN_MARGIN = 8;

/** How far to move a box so that it lies between the screen's edges. */
export function shiftInto(left: number, right: number, screen: number): number {
  const inwards = Math.min(screen - SCREEN_MARGIN - right, 0);
  return Math.max(inwards, SCREEN_MARGIN - left);
}

/** Starts the menu in `root`. Returns the teardown. */
export function popMenu(root: HTMLElement, parts: PopMenuParts): () => void {
  const { trigger, menu, item, isOver = false } = parts;
  const listening = new AbortController();
  const options = { signal: listening.signal };

  const isOpen = () => root.hasAttribute("data-open");
  const items = () => [...menu.querySelectorAll<HTMLElement>(item)];
  const isCurrent = (el: HTMLElement) =>
    el.getAttribute("aria-checked") === "true";

  function open() {
    parts.onOpen?.();
    root.setAttribute("data-open", "");
    trigger.setAttribute("aria-expanded", "true");
    menu.inert = false;
    const all = items();
    (all.find(isCurrent) ?? all[0])?.focus({ preventScroll: true });
    trigger.inert = isOver;
  }

  function close() {
    trigger.inert = false;
    // Before the menu is inert, which would drop the focus.
    if (menu.contains(document.activeElement))
      trigger.focus({ preventScroll: true });
    menu.inert = true;
    trigger.setAttribute("aria-expanded", "false");
    root.removeAttribute("data-open");
    parts.onClose?.();
  }

  function toggle() {
    if (isOpen()) close();
    else open();
  }

  function pick(event: MouseEvent) {
    const picked = (event.target as Element).closest<HTMLElement>(item);
    // The second press of a double click on the button may land on an item.
    if (!picked || event.detail > 1) return;
    parts.onPick(picked);
    close();
  }

  function moveFocus(event: KeyboardEvent) {
    const all = items();
    const at = all.findIndex((el) => el === document.activeElement);
    const isRtl = getComputedStyle(root).direction === "rtl";
    const to = {
      ArrowRight: at + (isRtl ? -1 : 1),
      ArrowLeft: at + (isRtl ? 1 : -1),
      ArrowDown: at + 1,
      ArrowUp: at - 1,
      Home: 0,
      End: all.length - 1,
    }[event.key];
    if (to === undefined) return;
    event.preventDefault();
    all[(to + all.length) % all.length]!.focus({ preventScroll: true });
  }

  function press(event: KeyboardEvent) {
    if (!isOpen()) return;
    if (event.key === "Tab") close();
    if (event.key !== "Escape") return moveFocus(event);
    // A dialog around the menu stays open.
    event.preventDefault();
    event.stopPropagation();
    close();
  }

  function leave(target: EventTarget | null) {
    if (isOpen() && target instanceof Node && !root.contains(target)) close();
  }

  trigger.addEventListener("click", toggle, options);
  menu.addEventListener("click", pick, options);
  root.addEventListener("keydown", press, options);
  root.addEventListener("focusout", (e) => leave(e.relatedTarget), options);
  document.addEventListener("pointerdown", (e) => leave(e.target), options);

  return () => {
    listening.abort();
    close();
  };
}
